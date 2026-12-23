// @ts-check
/**
 * Workaround for IE9 local storage :V
 *
 * This fix is intended for IE in general and especially for IE9,
 * where localStorage is defined as system variable.
 *
 */

window.LCstorage = window.localStorage;
if (document.all && !window.localStorage) {
    window.LCstorage = {};
    window.LCstorage.removeItem = function () { };
}

/**
 * The result of dojo.declare is captured in a plain global var so the type
 * checker can infer the class shape from the object literal and follow the
 * inheritance chain. dojo.declare still registers the dotted path
 * (com.nuclearunicorn.core.Control) exactly as before.
 */
var Control = dojo.declare("com.nuclearunicorn.core.Control", null, {
	//Base control class. Must be a superclass for all game components.
});

/**
 * core.js - a collection of base classes shared among all components of the game.
 * UI controls go there.
 * 
 * This should be your starting point to get familiar with the KG codebase. It has the most comments and explanation on some of KG's idiosincracies.
 * The next file to check is `game.js`
 */


/**
 * A base class for every tab manager component like science, village, bld, etc
 * Ideally every manager should be a subclass of a TabManager. See reference implementation in religion.js
 */
var TabManager = dojo.declare("com.nuclearunicorn.core.TabManager", Control, {

	/**
	 * This may not be obvious, but all objects instantiated there will be STATIC and shared among all the instances of the class.
	 *
	 * Wrong:
	 *
	 * >>  arrayField: []
	 *
	 * Correct:
	 *
	 * >>  arrayField: null,
	 * >>
	 * >>  constructor: function() { this.arrayField = []; }
	 */

	//effectsCachedExisting is a table of the names of every possible effect on each item in this game tab.
	//If an effect somehow isn't in here, the TabManager doesn't know it exists.
	/** @type {Record<string, number>} */
	effectsCachedExisting: /** @type {any} */ (null),
	/** @type {{meta: any[], provider?: {getEffect: (item: any, effectName: string) => number}}[]} */
	meta: /** @type {any} */ (null),
	/** @type {Record<string, {collapsed: boolean}>} */
	panelData: /** @type {any} */ (null),

	//Declared by subclasses; listed here so the base methods that rely on
	//them (updateEffectCached, etc.) are part of the checked contract.
	/** @type {GamePage} the instance type is declared in game.js */
	game: /** @type {any} */ (null),
	/** @type {Record<string, number>} */
	effectsBase: /** @type {any} */ (null),

	/**
	 * Constructors are INHERITED automatically and CHAINED in the class hierarchy
	 */
	constructor: function(){
		this.effectsCachedExisting = {};
		this.meta = [];
		this.panelData = {};
	},

	/**
	 * Methods however are NOT. Use this.inherited(arguments) to call a base method;
	 */

	registerPanel: function(id, panel){
		if (!this.panelData[id]){
			this.panelData[id] = {
				collapsed: panel.collapsed
			};
		}
		panel.collapsed = this.panelData[id].collapsed;
		dojo.connect(panel, "onToggle", this, function(collapsed){
			this.panelData[id].collapsed = collapsed;
		});
	},

	 /**
	 * @param meta	- metadata set (e.g. buildings list, upgrades list, etc)
	 * @param provider - any object having getEffect(metaElem, effectName) method
	 */
	registerMeta: function(type, meta, provider){
		if (!type) {
			this.meta.push({meta: meta, provider: provider});
		} else if (type == "research") {
			this.meta.push({
				meta: meta,
				provider: { getEffect : function(item, effect){
					return (item.researched && item.effects) ? item.effects[effect] : 0;
				}}
			});
		} else if (type == "stackable") {
			this.meta.push({
				meta: meta,
				provider: { getEffect : function(item, effect){
					return (item.effects) ? item.effects[effect] * item.on : 0;
				}}
			});
		}
	},

	/*
		TODO: do we need this? can this be simplified?
	*/
	setEffectsCachedExisting: function() {
		// Set effectsCachedExisting based on meta
		for (var a = 0; a < this.meta.length; a++){
			if (this.meta[a].meta){
				for (var i = 0; i < this.meta[a].meta.length; i++){
					for (var effect in this.meta[a].meta[i].effects) {
						this.effectsCachedExisting[effect] = 0;
					}
				}
			}
		}
		// Set effectsCachedExisting based on effectsBase
		if (typeof(this.effectsBase) == "object") {
			for (var effect in this.effectsBase) {
				this.effectsCachedExisting[effect] = 0;
			}
		}
	},

	updateEffectCached: function() {
		var effectsBase = this.effectsBase;
		if (effectsBase){
			effectsBase = this.game.resPool.addBarnWarehouseRatio(effectsBase);
		}

		//Initialize effectsCachedExisting to effectsBase
		for (var name in this.effectsCachedExisting) {
			this.effectsCachedExisting[name] = (effectsBase && effectsBase[name]) ? effectsBase[name] : 0;
		}

		for (var i = 0; i < this.meta.length; i++){
			//This will collect all meta effects into effectsCachedExisting
			//We're just using it as a temporary holding area
			this.updateMetaEffectCached(this.meta[i]);
		}

		var globalEffects = this.game.globalEffectsCached;
		for (var name in this.effectsCachedExisting) {
			var effect = this.effectsCachedExisting[name];
			this.effectsCachedExisting[name] = 0; //zero it out after using it

			// Previously, catnip demand (or other buildings that both affect the same resource)
			// could have theoretically had more than 100% reduction because they diminished separately,
			// this takes the total effect and diminishes it as a whole.
			if (this._hasLimitedDiminishingReturn(name) && effect !== 0) {
				effect = this.game.getLimitedDR(effect, 1);
			}

			// Add effect in globalEffectsCached, in addition of other managers
			globalEffects[name] = typeof(globalEffects[name]) == "number" ? globalEffects[name] + effect : effect;
		}
	},

	updateMetaEffectCached: function (metadata) {
		//The object named "metadata" is a group of items from a panel in a tab in the game.
		//For example, all Bonfire buildings, or all Order of the Sun upgrades, or all policies.
		for (var i = 0; i < metadata.meta.length; i++){
			var meta = metadata.meta[i];
			meta.totalEffectsCached = {};
			//The object named "meta" is an individual item in the game.

			//Every provider ultimately reads the value out of the item's own effects,
			//so an effect the item does not define can only ever come back as 0.
			//Looping over the item's effects instead of every effect name the manager
			//knows about skips ~98% of the calls for an identical result.
			var effects = meta.effects;
			if (meta.stages){
				//stageable buildings swap their effects out with the active stage
				var stage = meta.stages[meta.stage || 0];
				if (stage && stage.effects){
					effects = stage.effects;
				}
			}

			//Populate totalEffectsCached by looping through the effects this item has
			for (var effectName in effects){
				//effects not registered on the manager were skipped before, keep skipping them
				if (!(effectName in this.effectsCachedExisting)){
					continue;
				}
				var effect;
				if (metadata.provider){
					effect = metadata.provider.getEffect(meta, effectName) || 0;
				} else {
					effect = effects[effectName] || 0;
				}
				if (effect != 0) { //ONLY create the entry if it matters
					meta.totalEffectsCached[effectName] = effect;
					//Hack to reduce number of nested loops:
					// temporarily collect the values in effectsCachedExisting.
					this.effectsCachedExisting[effectName] += effect;
				}
			}
		}
	},

	_hasLimitedDiminishingReturn: function(name) {
		return name == "catnipDemandRatio"
		    || name == "fursDemandRatio"
		    || name == "ivoryDemandRatio"
		    || name == "spiceDemandRatio"
		    || name == "unhappinessRatio";
	},

	/**
	 * Returns a cached combined value of effect of all managers, for effect existing in the manager
	 * Will calculate effect value of the manager if the value of effect of all managers is not yet implemented (launch of the game)
	 */
	 /*
	getEffect: function(name){
		// Search only if effect exists in the manager
		if (typeof(this.effectsCachedExisting[name]) == "undefined"){
			return 0;
		}
		// Search only if effect is not yet in the globalEffectsCached
		var cached = this.game.globalEffectsCached[name];
		if (cached != undefined) {
			return cached;
		}

		// Search
		var effect = 0;
		for (var i = 0; i< this.meta.length; i++){
			var effectMeta = this.getMetaEffect(name, this.meta[i]);
			effect += effectMeta;
		}
		return effect;
	},
*/
	/**
	 * Returns an effect from a generic array of effects like gamePage.bld.buildingsData
	 * Replacement for getEffect() method
	 */
	getMetaEffect: function(name, metadata){
		var totalEffect = 0;
		if (!metadata.meta){
			return 0;
		}
		for (var i = 0; i < metadata.meta.length; i++){
			var meta = metadata.meta[i];
			//
			// This is an ugly hack for managers like workshop or science
			// Ideally just a getter handler should be called there returning correct value
			//

			var effect = 0;
			if (meta.totalEffectsCached){
				effect = meta.totalEffectsCached[name] || 0;
			}
			totalEffect += effect;
		}

		return totalEffect || 0;
	},

	getMeta: function(name, metadata){
		for (var i = 0; i < metadata.length; i++){
			var meta = metadata[i];

			if (meta.name == name){
				return meta;
			}
		}
		console.error("Could not find metadata for ", name, "in", metadata);
	},

	/**
	 * @param {string} [metaId] A human-readable name for the metadata we're trying to load.
	 * 				Optional parameter displayed only in error logging messages.
	 * 				Exists for developer convenience purposes.
	 */
	loadMetadata: function(meta, saveMeta, metaId){
		if (!saveMeta){
			console.trace();
			console.warn("Unable to load metadata table '" + metaId + "', save record is empty");
			return;
		}

		for (var i = 0; i < saveMeta.length; i++){
			var savedMetaElem = saveMeta[i];

			if (savedMetaElem != null){
				var elem = this.getMeta(savedMetaElem.name, meta);

				if (!elem) { continue; }

				for (var fld in savedMetaElem){
					if (fld == "name") {
						continue;
					}
					if (!elem.hasOwnProperty(fld)){
						console.warn("Can't find elem." + fld + " in", elem);
					}
					if (savedMetaElem[fld] !== undefined) {
						if (savedMetaElem[fld] != null && typeof(savedMetaElem[fld]) == "object") {
							this.loadMetadata(elem[fld], savedMetaElem[fld], metaId + "." + fld);
						} else {
							elem[fld] = savedMetaElem[fld];
						}
					}
				}
			}

		}
	},

	/**
	 * 
	 * @param {*} meta 
	 * @param {*} fields 
	 * @param {*} replacer - function(key, value)
	 * If returns undefined, metadata field will not be serialized
	 * @returns 
	 */
	filterMetadata: function(meta, fields, replacer){
		var filtered = [];
		for (var i = 0; i < meta.length; i++){
			var clone = {};

			for (var j = 0; j < fields.length; j++){
				var fld = fields[j];
				/*if (!meta[i].hasOwnProperty(fld)){
					console.warn("Can't find elem." + fld + " in", meta[i]);
				}*/

				var value = meta[i][fld];
				if (replacer){
					value = replacer(fld, meta[i][fld]);
				} else {
					value = meta[i][fld];
				}

				if (value !== undefined){
					clone[fld] = value;
				}
			}
			filtered.push(clone);
		}
		return filtered;
	},

	//TODO: add saveMetadata

	/**
	 * TODO: this logic is very confusing. Ideally the only place devs need to change should be building metadata.
	 */
	resetStateStackable: function(bld) {
		bld.val = 0;
		bld.on = 0;
		if (bld.noStackable == "undefined") {
			bld.noStackable = false;
		}
		if (bld.isAutomationEnabled != undefined) {
			bld.isAutomationEnabled = null;
		}

		// Automatic settings of togglable

		if (bld.lackResConvert != undefined) {
			// Exceptions (when convertion is caused by an upgrade)
			bld.togglable = true;
		}

		for (var effect in bld.effects) {
			if (effect == "energyConsumption" || effect == "magnetoRatio" || effect == "productionRatio") {
				// Exceptions (when energyConsumption is caused by an upgrade)
				bld.togglable = (bld.name == "oilWell" || bld.name == "biolab" || bld.name == "chronosphere" || bld.name == "aiCore") ? false : true;
			}
		}
	},

	resetStateResearch: function() {
		//TODO
	}
});

/**
 * Simple class from a right-sided console in the game UI
 *
 * TODO: all ui logic should be completely detached. Ideally game.msg should just post ("/msg") topic.
 */
dojo.declare("com.nuclearunicorn.game.log.Console", null, {
	static: {

		filters: {
			"astronomicalEvent": {
				title: $I("console.filter.astronomicalEvent"),
				enabled: true,
				unlocked: false
			},
			"hunt": {
				title: $I("console.filter.hunt"),
				enabled: true,
				unlocked: false
			},
			"trade": {
				title: $I("console.filter.trade"),
				enabled: true,
				unlocked: false
			},
			"craft": {
				title: $I("console.filter.craft"),
				enabled: true,
				unlocked: false
			},
			"workshopAutomation": {
				title: $I("console.filter.workshopAutomation"),
				enabled: true,
				unlocked: false
			},
			"meteor": {
				title: $I("console.filter.meteor"),
				enabled: true,
				unlocked: false
			},
			"ivoryMeteor": {
				title: $I("console.filter.ivoryMeteor"),
				enabled: true,
				unlocked: false
			},
			"unicornRift": {
				title: $I("console.filter.unicornRift"),
				enabled: true,
				unlocked: false
			},
			"unicornSacrifice": {
				title: $I("console.filter.unicornSacrifice"),
				enabled: true,
				unlocked: false
			},
			"alicornRift": {
				title: $I("console.filter.alicornRift"),
				enabled: true,
				unlocked: false
			},
			"alicornSacrifice": {
				title: $I("console.filter.alicornSacrifice"),
				enabled: true,
				unlocked: false
			},
			"alicornCorruption":{
				title: $I("console.filter.alicornCorruption"),
				enabled: true,
				unlocked: false
			},
			"tcShatter": {
				title: $I("console.filter.tcShatter"),
				enabled: true,
				unlocked: false
			},
			"tcRefine": {
				title: $I("console.filter.tcRefine"),
				enabled: true,
				unlocked: false
			},
			"faith": {
				title: $I("console.filter.faith"),
				enabled: true,
				unlocked: false
			},
			"elders": {
				title: $I("console.filter.elders"),
				enabled: true,
				unlocked: false
			},
			"blackcoin": {
				title: $I("console.filter.blackcoin"),
				enabled: true,
				unlocked: false
			},
			"festival": {
				title: $I("console.filter.festival"),
				enabled: true,
				unlocked: false
			},
			"undo": {
				title: $I("console.filter.undo"),
				enabled: true,
				unlocked: false
			},
			"explore": {
				title: $I("console.filter.explore"),
				enabled: true,
				unlocked: false
			},
			"combat": {
				title: $I("console.filter.combat"),
				enabled: true,
				unlocked: false
			}
		}
	},

	/** @type {any[]} */
	messages: /** @type {any} */ (null),
	maxMessages: 40,
	messageIdCounter: 0,
	/** @type {any} the UISystem instance, installed by GamePage */
	ui: null,
	/** @type {GamePage} */
	game: /** @type {any} */ (null),
	/** @type {Record<string, {title: string, enabled: boolean, unlocked: boolean, defaultUnlocked?: boolean}>} */
	filters: /** @type {any} */ (null),

	constructor: function(game) {
		this.game = game;
		this.messages = [];
		this.filters = dojo.clone(this.static.filters);
	},

	/**
	 * Prints message in the console. Returns a DOM node for the last created message
	 */
	msg : function(message, type, tag, noBullet) {
		 if (tag && this.filters[tag]){
            var filter = this.filters[tag];

            if (!filter.unlocked){
                filter.unlocked = true;
                this.ui.renderFilters();
            } else if (!filter.enabled){
                return;
            }
        }

		var hasCalendarTech = this.game.science.get("calendar").researched;

		var logmsg = {
			text: message,
			type: type,
			tag: tag,
			noBullet: noBullet,
			id: "consoleMessage_" + (this.messageIdCounter++),
			hasCalendarTech: hasCalendarTech,
			year: hasCalendarTech ? this.game.calendar.year.toLocaleString() : null,
			seasonTitle: hasCalendarTech ? this.game.calendar.getCurSeasonTitle() : null,
			seasonTitleShorten: hasCalendarTech ? this.game.calendar.getCurSeasonTitleShorten() : null

		};
		this.messages.push(logmsg);


		if (this.messages.length > this.maxMessages){
			this.messages.shift();
		}

		this.ui.renderConsoleLog();

		this.ui.notifyLogEvent(logmsg);

		return logmsg;
	},

	clear: function(){
		this.messages = [];
		this.ui.renderConsoleLog();
	},

	//Sets a single filter to be not unlocked anymore
	lockFilter: function(filterName) {
		var filter = this.filters[filterName];
		if (filter) {
			filter.unlocked = false;
			this.ui.renderFilters();
		} else {
			console.error("Error: Invalid filter name passed to lockFilter.");
		}
	},

	resetState: function (){
		for (var fId in this.filters){
			var filter = this.filters[fId];
			filter.unlocked = filter.defaultUnlocked || false;
			filter.enabled = true;
		}
		//TODO: find usage and call ui.renderFilters
		this.ui.renderFilters();
	},

	save: function(saveData){
		var saveFilters = {};
		for (var fId in this.filters) {
			var filter = this.filters[fId];
			saveFilters[fId] = {unlocked: filter.unlocked, enabled: filter.enabled};
		}

		saveData.console = {
			filters: saveFilters
		};
	},

	load: function(saveData){
		if (saveData.console && saveData.console.filters){
			for (var fId in saveData.console.filters){
				var savedFilter = saveData.console.filters[fId];

				if (this.filters[fId]) {
					this.filters[fId].unlocked = savedFilter.unlocked;
					this.filters[fId].enabled = savedFilter.enabled;
				}
			}
		}
	}
});

var ButtonController = dojo.declare("com.nuclearunicorn.game.ui.ButtonController", null, {
	/** @type {GamePage} */
	game: /** @type {any} */ (null),
	/** @type {Record<string, any>} */
	controllerOpts: /** @type {any} */ (null),


	constructor: function(game, controllerOpts){
		this.game = game;
		if (!this.game) {
			throw new Error("The game instance must be defined for the controller");
		}
		this.controllerOpts = controllerOpts || {};
	},

	fetchModel: function(options) {
		var model = this.initModel(options);
		model.name = this.getName(model);
		model.type = this.getType(model);
		model.description = this.getDescription(model);
		model.prices = this.getPrices(model);
		model.priceRatio = options.priceRatio;
		model.handler = options.handler;
		model.twoRow = options.twoRow;

		this.updateEnabled(model);
		this.updateVisible(model);

		return model;
	},

	fetchExtendedModel: function(model) {
		var prices = model.prices;
		var priceModels = [];

		if (prices) {
			for ( var i = 0; i < prices.length; i++){
				var price = prices[i];
				priceModels.push(this.createPriceLineModel(model, price));

			}
		}
		model.priceModels = priceModels;
	},

	initModel: function(options) {
		var mdl = this.defaults();
		mdl.options = options;
		mdl.isInQueue = Boolean(options.isInQueue);
		return mdl;
	},

	defaults: function() {
		return  {
			name: "",
			description: "",
			type: "",
			visible: true,
			enabled: true,
			handler: null,
			prices: null,
			priceRatio: null,
			twoRow: null,
			refundPercentage: 0.5,
			// ---
			highlightUnavailable: false,
			resourceIsLimited: "",
			multiplyEffects: false,
			isInQueue: false //Used for tooltip rendering (queued embassies)
		};
	},

	createPriceLineModel: function(model, price) {
		var res = this.game.resPool.get(price.name);
		return {
			title : res.title || res.name,
			name: price.name,
			val: price.val,
			progress: res.value / price.val,
			displayValue: this.game.getDisplayValueExt(price.val)
		};

	},

	hasResources: function(model, prices){
		if (!prices){
			prices = this.getPrices(model);
		}

		return this.game.resPool.hasRes(prices);
	},

	updateEnabled: function(model){
		model.enabled = this.hasResources(model, model.prices);
		model.highlightUnavailable = this.game.opts.highlightUnavailable;

		if (!this.game.opts.highlightUnavailable){
			return;
		}

		//---------------------------------------------------
		//		a bit hackish place for price highlight
		//---------------------------------------------------
		var limited = this.game.resPool.isStorageLimited(model.prices);
		//---- now highlight some stuff in vanilla js way ---
		model.resourceIsLimited = limited;
	},

	updateVisible: function(model) {
		//do nothing
		if (this.controllerOpts && this.controllerOpts.updateVisible) {
			this.controllerOpts.updateVisible.apply(this, arguments);
		}
	},

	/**
	 * Lightweight visibility getter.
	 * Syntaxic sugar for init/updateVisible
	 * @param {Record<string, any>} options
	 * @returns {boolean}
	 */
	isVisible: function(options) {
		var model = this.initModel(options);
		this.updateVisible(model);
		return !!model.visible;
	},

	getPrices: function(model){
		return model.options.prices || [];
	},

	getName: function(model){
		if (this.controllerOpts.getName){
			return this.controllerOpts.getName.apply(this, arguments);
		}
		return model.options.name;
	},

	getDescription: function(model){
		return model.options.description;
	},

	getType: function(model){
		return model.options.type;
	},

	/**
	 * Deprecated method for price management (increases price property stored in button)
	 */
	adjustPrice:function(model, ratio ){
		var prices = this.getPrices(model);
		if (prices.length){
			for ( var i = 0; i < prices.length; i++){
				var price = prices[i];

				price.val = price.val * ratio;
			}
		}

		this.game.render();
	},

	/**
	 * Deprecated method for price management (same as above, but decreases price on sale)
	 */
	rejustPrice: function(model, ratio){
		var prices = model.prices;
		if (prices.length){
			for ( var i = 0; i < prices.length; i++){
				var price = prices[i];

				price.val = price.val / ratio;

			}
		}
		this.game.render();
	},

	payPrice: function(model) {
		this.game.resPool.payPrices(model.prices);
		model.prices = this.getPrices(model);
	},
	
	payPriceForUndoRefund: function(model) {
		//Shamelessly copied from the refund code, except we'll lose resources instead of gaining them!
		if (!model.prices.length){
			console.warn("unable pay prices for undo refund a building, no prices specified in metadata :O");
			return;
		}
		for ( var i = 0; i < model.prices.length; i++){
			var price = model.prices[i];

			var res = this.game.resPool.get(price.name);
			if (res.isRefundable(this.game) && !price.isTemporary) {
				this.game.resPool.addResEvent(price.name, -price.val * model.refundPercentage);
			} else {
				// No refund to undo
			}
		}
		model.prices = this.getPrices(model);
	},

	clickHandler: function(model, event){
		model.handler.apply(this, [model, event]);
	},

	/* This is probably the most important function in the button's code--when you click the button, it does the thing.
	 * This function also handles logic such as "what if you click the button but can't afford it right now."
	 * The name "buy item" is somewhat misleading, as ALL buttons in the UI (at least, all that inherit from this class)
	 * use this function.  Buttons like the "send hunters" button or the "reset game" button use their clickHandler to do the thing.
	 * Other buttons such as those for buildings or techs override the buyItem function to put their own custom logic in, but
	 * all implementations of buyItem follow the same principles.
	 * @param model	Object.  The model of this item.  For those unfamiliar with the Kittens Game game engine, the model
	 * 				specifies data such as the name of the item, whether it's visible, whether it's enabled, its prices,
	 * 				its effects, the metadata associated with this building, etc.
	 * @param event	(OPTIONAL) Object.  If given, contains information such as whether the shift key was pressed.  This is
	 * 				used by buildings to determine if we're buying 1, buying 10, buying all, etc.  If null, uses default behavior.
	 * @param callback	Function.  This is how we communicate the results of trying to buy the item.  The callback function is called
	 * 				with two parameters.  The first is itemBought, a Boolean encoding whether one or more items were bought.
	 * 				The second is an object containing the following field:
	 * 					reason		String.  Used as an enumeration encoding *why* the result happened the way it did.
	 * 								If itemBought is true, can be one of the following values:
	 * 									"paid-for"		We met the requirements & bought the item legitimately.
	 * 									"dev-mode"		We bought this item in dev mode ignoring the cost & requirements.
	 * 									"item-is-free"		The item has no cost or requirements.
	 * 								If itemBought is false, can be one of the following values:
	 * 									"not-unlocked"		The item is not unlocked yet.
	 * 									"already-bought"	For one-time purchases, the item is already bought.
	 * 													For purchases with a limit, we are at that limit.
	 * 									"blocked"			A conflicting item has already been bought.
	 * 													Also used by some policies to indicate additional unmet requirements.
	 * 									"player-denied"	This item requires the player to confirm their choice, but
	 * 													the player decided not to confirm the purchase.
	 * 									"cannot-afford"	The player can't afford the price of this item right now.
	 * 									"not-enabled"		For some unspecified reason, this item is not available.
	 * 				If the callback function returns anything, the return value from that function is ignored.
	 * @returns BuyItemResult
	 */
	buyItem: function(model, event){
		if (this.game.isReadOnly()) {
			return {
				itemBought: false,
				reason: "read-only"
			};
		}
		if (!this.hasResources(model)) {
			return {
				itemBought: false,
				reason: "cannot-afford"
			};
		}
		if (!model.enabled) {
			return {
				itemBought: false,
				reason: "not-enabled"
			};
		}
		//Else, we meet all requirements to buy this item:
		if (!event) { event = {}; /*event is an optional parameter*/ }
		this.clickHandler(model, event);
		this.payPrice(model);

		if (model.priceRatio){
			this.adjustPrice(model.priceRatio);
		}

		//A lot of normal UI buttons that don't involve building things use this method, so check if things are free:
		return {
			itemBought: true,
			reason: ((model.prices && model.prices.length) ? "paid-for" : "item-is-free")
		};
	},

	refund: function(model){
		if (!model.prices.length){
			console.warn("unable to refund building, no prices specified in metadata :O");
			return;
		}
		for ( var i = 0; i < model.prices.length; i++){
			var price = model.prices[i];

			var res = this.game.resPool.get(price.name);
			if (res.isRefundable(this.game) && !price.isTemporary) {
				this.game.resPool.addResEvent(price.name, price.val * model.refundPercentage);
			} else {
				// No refund at all
			}
		}
	}
});

/**
 * A base class for game button. Inventing the wheel since 2014
 */

dojo.declare("com.nuclearunicorn.game.ui.Button", com.nuclearunicorn.core.Control, {

	model: null,
	controller: null,
	/** @type {GamePage} */
	game: /** @type {any} */ (null),

	//nodes

	domNode: null,
	container: null,

	tab: null,

	//--------------------
	//left part of the button
	buttonTitle: null,

	constructor: function(opts, game){
		this.game = game;

		this.setOpts(opts);
		this.init();
	},

	setOpts: function(opts){
		this.id = opts.id;
		this.controller = opts.controller;
		if (!this.controller) {
			throw new Error("Controller must be defined for the button");
		}
		//this.model = this.controller.fetchModel(opts);

		//screw this
		this.opts = opts;
	},

	//required by BuildingButton
	init: function(){

	},

	updateVisible: function(){
		if (!this.domNode){
			return;
		}

		// locked structures are invisible
		if (this.model.visible){
			if (this.domNode.style.display === "none"){
				this.domNode.style.display = "block";
			}
		} else {
			if (this.domNode.style.display === "block"){
				this.domNode.style.display = "none";
			}
		}
	},

	updateEnabled: function(){
		if (!this.domNode){
			return;
		}
		dojo.toggleClass(this.domNode, "disabled", !this.model.enabled);
		dojo.toggleClass(this.domNode, "limited", !this.model.enabled && !!this.model.resourceIsLimited);

		//runs every tick, only touch the DOM on change
		var ariaDisabled = this.model.enabled ? "false" : "true";
		if (this.buttonTitle && this.buttonTitle.getAttribute("aria-disabled") != ariaDisabled){
			this.buttonTitle.setAttribute("aria-disabled", ariaDisabled);
		}
	},

	update: function() {
		//hidden buttons only check if they should reappear, no pricing
		if (this.model && !this.model.visible && !this.controller.isVisible(this.opts)) {
			return;
		}
		this.model = this.controller.fetchModel(this.opts);
		this.updateEnabled();
		this.updateVisible();

		//can be potentially dangerous given that we now have markup in the model titles
		if (this.buttonTitle){
			UIUtils.setHTML(this.buttonTitle, this.model.name);
		}
	},


	/**
	 * Renders button. Method is usually called once the tab is created.
	 */
	render: function(btnContainer){
		this.model = this.controller.fetchModel(this.opts);

		this.container = btnContainer;

		this.domNode = dojo.create("div", {
			style: {
				position: "relative",
				display: this.model.visible ? "block" : "none"
			}
		}, btnContainer);

		if (this.model.twoRow) {
			dojo.style(this.domNode, "marginLeft", "auto");
			dojo.style(this.domNode, "marginRight", "auto");
		}

		this.buttonContent = dojo.create("div", {
			className: "btnContent",
			title: this.model.description
		}, this.domNode);

		//the title is the focusable button: the sell/on/off links must stay siblings, a role=button would swallow them
		this.buttonTitle = dojo.create("span", {
			innerHTML: this.model.name,
			className: "btnTitle",
			role: "button",
			tabIndex: 0,
			"aria-disabled": this.model.enabled ? "false" : "true",
			//attachTooltip fills #tooltip on focus, even when the popup itself stays hidden
			"aria-describedby": "tooltip",
			style: {}
		}, this.buttonContent);

		this.domNode.className = "btn nosel";

		if (!this.model.enabled){
			this.domNode.className += " disabled";
		}

		this.updateVisible();
		this.afterRender();

		dojo.connect(this.domNode, "onclick", this, "onClick");
		dojo.connect(this.domNode, "onkeypress", this, "onKeyPress");
		dojo.connect(this.buttonTitle, "onkeydown", this, "onKeyDown");
	},

	animate: function(){
		var btnNode = jQuery(this.domNode);

		btnNode.animate({
			opacity: 0.5
		}, 70, function(){
			btnNode.animate({
				opacity: 1.0
			}, 70);
		});
	},

	onClick: function(event){
		if (this.game.isReadOnly()){
			return;
		}
		this.animate();
		var self = this;
		var result = this.controller.buyItem(this.model, event);
		if (result.itemBought){
			self.update();
		} else {
			this.announceFailure(result.reason);
		}
	},

	/* A failed click is silent on screen (just a disabled-looking button), so say why */
	announceFailure: function(reason){
		var key = {
			"cannot-afford": "ui.web.aria.cannot.afford",
			"already-bought": "ui.web.aria.already.bought",
			"not-enabled": "ui.web.aria.not.available"
		}[reason];
		if (key) {
			UIUtils.announce($I(key));
		}
	},

	onKeyPress: function(e){
		//Enter on a sell/on/off link must not also buy the building
		if (e.key == "Enter" && (e.target == this.buttonTitle || e.target == this.domNode)){
			this.onClick(e);
		}
	},

	onKeyDown: function(e){
		if (e.key == " " && !e.repeat){
			e.preventDefault();
			this.onClick(e);
		}
	},

	afterRender: function(){
		var prices = this.model.prices;
		if (prices.length && !this.tooltip){

			var tooltip = dojo.create("div", {
			classname: "button_tooltip",
			style: {
				display: 	"none",
				border: 	"1px solid black",
				marginLeft:	"4px",

				padding: 	"5px",
				position:   "absolute",

				left: "170px",
				top: "-1px",

				width: "120px"

			}}, this.domNode);

			/**
			 * Create prices tooltip and store it inside of the button DOM node
			 */


			var tooltipPricesNodes = [];

			for ( var i = 0; i < prices.length; i++){
				var price = prices[i];

				var priceItemNode = dojo.create("div", {
						style : {
							overflow: "hidden"
						}
					}, tooltip);

				var nameSpan = dojo.create("span", { innerHTML: price.title, style: { float: "left"} }, priceItemNode );
				var priceSpan = dojo.create("span", { innerHTML: price.displayValue, style: {float: "right" } }, priceItemNode );

				tooltipPricesNodes.push({ "name" : nameSpan, "price": priceSpan});
			}

			dojo.connect(this.domNode, "onmouseover", this, dojo.partial(function(tooltip){ dojo.style(tooltip, "display", ""); }, tooltip));
			dojo.connect(this.domNode, "onmouseout", this,  dojo.partial(function(tooltip){ dojo.style(tooltip, "display", "none"); }, tooltip));


			this.tooltip = tooltip;
			this.tooltipPricesNodes = tooltipPricesNodes;

			console.log("this after render", this);
		}
	},

	/**
	 * Wrap sub-buttons in a hidden parent to keep update() working
	 */
	getButtonContent: function(){
		return dojo.create("div", { style: { 
			display: this.game.isReadOnly() ? "none" : "contents" }
		}, this.buttonContent);
	},

	/**
	 * Fast access snippet to create button links like "on", "off", "sell", etc.
	 * @param {function} [tooltipHtmlProvider] Optional.  If provided, this link will have its own tooltip.
	 */
	addLink: function(linkModel, tooltipHtmlProvider) {

		var longTitleClass = (linkModel.title.length > 4) ? "small" : "";
		var link = dojo.create("a", {
				href: "#",
				innerHTML: linkModel.title,
				className: longTitleClass + (linkModel.cssClass ? (" " + linkModel.cssClass) : ""),
				style:{
					paddingLeft: "2px",
					float: "right",
					cursor: "pointer"
				}
			}, null);
		if (linkModel.ariaLabel) {
			link.setAttribute("aria-label", linkModel.ariaLabel);
		}

		var linkHandler = dojo.connect(link, "onclick", this, dojo.partial(function(handler, event){
			event.stopPropagation();
			event.preventDefault();

			if (this.game.isReadOnly()){
				return;
			}

			var self = this;
			this.animate();
			// FIXME should as easy as handler.apply(this, [args...])
			dojo.hitch(this, handler, event, function(result) {
				if (result) {
					self.update();
				}
			})();


		}, linkModel.handler));

		dojo.place(link, this.getButtonContent());

		if (tooltipHtmlProvider) {
			UIUtils.attachTooltip(this.game, link, 0, 300, tooltipHtmlProvider);
		}

		return {
			link: link,
			linkHandler: linkHandler
		};
	},

	/*
	 * Add a link control with a collapsible menu of other links
	 */
	addLinkList: function(links){
		var linkList = {};

		var linksDiv = dojo.create("div", {
			style: {
				float: "right"
			}
		}, this.getButtonContent());

		var linksTooltip = dojo.create("div", {
			className: "linkContent",
			style: {
				display: "none",
				position: "absolute",
				float: "right",
				marginTop: "35px",
				zIndex: "100"
			},
		}, linksDiv);

		//linksTooltip.innerHTML = "<div>FOO</div><div>BAR</div><div>BAZ</div>";

		if (!links.length){
			return linkList;
		}
		//------------- root href --------------
		var link = dojo.create("a", {
			href: "#",
			className: links[0].id ? (links[0].id + "Link") : "",
			style: {
				display: "block",
				float: "right"
			},
			innerHTML: links[0].title,
			title: links[0].alt || links[0].title
		}, linksDiv);
		if (links[0].ariaLabel) {
			link.setAttribute("aria-label", links[0].ariaLabel);
		}

		linksTooltip.style.left = link.offsetLeft + 'px'; //hack hack hack
		//dropdown after its trigger, so Tab walks forward into it
		dojo.place(linksTooltip, linksDiv, "last");

		dojo.connect(link, "onclick", this, dojo.partial(function(handler, event){
			event.stopPropagation();
			event.preventDefault();

			if (this.game.isReadOnly()){
				return;
			}

			dojo.hitch(this, handler)();

			this.update();
		}, links[0].handler));

		linkList[links[0].id] = { link : link };

		if (links.length <= 1){
			return linkList;
		}

		//-----------dropdown

		dojo.connect(linksDiv, "onmouseover", this, dojo.partial(function(tooltip){ dojo.style(tooltip, "display", "block"); }, linksTooltip));
		dojo.connect(linksDiv, "onmouseout", this,  dojo.partial(function(tooltip){ dojo.style(tooltip, "display", "none"); }, linksTooltip));
		//keyboard: unfold the dropdown while focus is anywhere inside it
		linksDiv.addEventListener("focusin", function(){ linksTooltip.style.display = "block"; });
		linksDiv.addEventListener("focusout", function(e){
			if (!linksDiv.contains(/** @type {Node|null} */ (e.relatedTarget))) {
				linksTooltip.style.display = "none";
			}
		});

		for (var i = 1; i < links.length; i++){

			var link = dojo.create("a", {
				href: "#",
				innerHTML: links[i].title,
				title: links[i].alt || links[i].title,
				className:"dropdown-link",
				style:{
					display: "block",
				}
			}, linksTooltip);
			if (links[i].ariaLabel) {
				link.setAttribute("aria-label", links[i].ariaLabel);
			}

			dojo.connect(link, "onclick", this, dojo.partial(function(handler, event){
				event.stopPropagation();
				event.preventDefault();

				if (this.game.isReadOnly()){
					return;
				}

				dojo.hitch(this, handler)();

				this.update();
			}, links[i].handler));
			linkList[links[i].id] = { link : link };
		}

		return linkList;
	}
});



var ButtonModernController = dojo.declare("com.nuclearunicorn.game.ui.ButtonModernController", ButtonController, {

	defaults: function() {
		var result = this.inherited("defaults", arguments);

		result.simplePrices = true;
		result.hasResourceHover = false;
		result.tooltipName = false;
		return result;
	},

	getFlavor: function(model){
		return undefined;
	},

	/** @returns {Record<string, number>|undefined} */
	getEffects: function(model){
		return undefined;
	},

	/** @returns {Record<string, number>|undefined} */
	getTotalEffects: function(model){
		return undefined;
	},

	/** @returns {number|undefined} */
	getNextEffectValue: function(model, effectName) {
		return undefined;
	},

	createPriceLineModel: function(model, price) {
		return this._createPriceLineModel(price, model.simplePrices);
	},

	_createPriceLineModel: function(price, simplePrices, indent) {
		var res = this.game.resPool.get(price.name);
		var hasRes = res.value >= price.val;

		var hasLimitIssue = res.maxValue && ((price.val > res.maxValue && !indent) || price.baseVal > res.maxValue);
		if (price.val == Infinity && !indent) {
			hasLimitIssue = true; //The player can't have infinite of any resource.
		}
		var asterisk = hasLimitIssue ? "*" : "";	//mark limit issues with asterisk

		var displayValue = hasRes || simplePrices
				? this.game.getDisplayValueExt(price.val)
				: this.game.getDisplayValueExt(res.value) + " / " + this.game.getDisplayValueExt(price.val) + asterisk;
		var resPerTick = this.game.getResourcePerTick(res.name, true);
		var eta = 0;
		if (!hasRes && resPerTick > 0 && !simplePrices) {
			eta = (price.val - res.value) / (resPerTick * this.game.getTicksPerSecondUI());
			if (eta >= 1) {
				displayValue += " (" + this.game.toDisplaySeconds(eta) + ")";
			}
		}

		if (!indent) {
			indent = 0;
		}

		var result = {
			title : res.title || res.name,
			name: price.name,
			val: price.val,
			hasResources: hasRes,
			displayValue: displayValue,
			indent: indent,
			eta: eta,
			hasLimitIssue: hasLimitIssue
		};

		//unroll prices to the raw resources
		if (!hasRes && res.craftable && !simplePrices && res.name != "wood") {
			var craft = this.game.workshop.getCraft(res.name);
			var diff = price.val - res.value;
			//Only unroll if we've unlocked the craft; don't unroll infinite prices
			if (craft.unlocked && isFinite(diff)) {
				var craftRatio = this.game.getResCraftRatio(res.name);
				result.title = "+ " + result.title;
				result.children = [];

				var components = this.game.workshop.getCraftPrice(craft);
				for (var j in components) {
					// Round up to the nearest craftable amount
					var val = Math.ceil(components[j].val * diff / (1 + craftRatio));
					var remainder = val % components[j].val;
					if (remainder != 0 && isFinite(remainder)) {
						val += components[j].val - remainder;
					}

					var comp = {name: components[j].name, val: val, baseVal: components[j].val};

					var compResult = this._createPriceLineModel(comp, simplePrices, indent + 1);
					result.children.push(compResult);
				}
			}
		}
		return result;
	},

	fetchExtendedModel: function(model) {
		this.inherited(arguments);
		model.flavor = this.getFlavor(model);
		this.updateEffectModels(model);
	},

	updateEffectModels: function(model) {
		var effectsList = this.getEffects(model);
		model.effectModels = [];
		if (!effectsList || Object.keys(effectsList).length === 0) {
			return;
		}

		//-----------------------------------------
		var displayEffects = effectsList;
		var isEffectMultiplierEnabled = model.multiplyEffects && this.game.ui.isEffectMultiplierEnabled();
		if (isEffectMultiplierEnabled) {
			displayEffects = this.getTotalEffects(model) || effectsList;
		}
		for (var effectName in effectsList) {
			var effectMeta = this.game.getEffectMeta(effectName);
			var effectValue = displayEffects[effectName];

			var displayParams = this.game.getEffectDisplayParams(effectName, effectValue, false /*showIfZero*/);
			//The function might have returned null if this is the type of effect that's supposed to be hidden.
			if (displayParams) {
				model.effectModels.push(displayParams);
			}
		}
	},

	isPrecraftAvailable: function(model){
		for (var i in model.prices){
			var price = model.prices[i];
			if (price.name == "wood") {
				if (this.game.village.getKittens() == 0) {
					//(We don't want any kittens starving to death.)
					return true;
				}
				//Else, treat wood as non-craftable
				continue;
			}
			if (price.name == "tears") { return true; }
			var res = this.game.resPool.get(price.name);
			if (res.craftable){
				return true;
			}
		}
		return false;
	},

	//craftWood: also convert catnip into the wood shortfall (long-press precraft). Off by default
	//since crafting wood while kittens are present risks catnip starvation.
	precraft: function(model, craftWood){
		this.fetchExtendedModel(model);
		for (var i in model.priceModels){
			var price = model.priceModels[i];
			this._precraftRes(price, craftWood);
		}
	},

	_precraftRes: function(price, craftWood) {
		if (price.children) {
			for (var i in price.children) {
				this._precraftRes(price.children[i], craftWood);
			}
		}

		var game = this.game;
		if (game.resPool.isStorageLimited([ price ])) { //Do not precraft if we cannot afford it anyways
			return;
		}
		var res = game.resPool.get(price.name);
		var amt = price.val - res.value;
		if (amt <= 0) {
			return;
		}
		if (res.name == "wood" && game.village.getKittens() > 0 && !craftWood) {
			//Don't craft wood if we have kittens, as there's risk of causing starvation
			return;
		}
		if (res.craftable && game.workshop.getCraft(res.name).unlocked) {
			var baseAmt = amt / (1 + game.getResCraftRatio(res.name));
			game.workshop.craft(res.name, baseAmt, false /*no undo*/, true /*force all*/);
		}
		if (res.name == "tears" && game.religion.getHasUnlockedUnicornSacrifice()) {
			game.religion.sacrificeUnicornsToTarget(amt);
		}
	},
	getName: function(model){
		if (this.controllerOpts.getName){
			return this.controllerOpts.getName.apply(this, arguments);
		}
		var name = "<div class=\"label\"><span class=\"label-content\">" + model.options.name + "</span></div>";
		return name;
	}
});

var ButtonModernHelper = {
	getSellTooltip: function(game, model) {
		var tooltip = dojo.create("div", { className: "tooltip-inner" }, null);
		dojo.create("div", {
			innerHTML: $I("btn.sell.tooltip", [game.toDisplayPercentage(model.refundPercentage) +"%"]),
			className: "desc"
		}, tooltip);

		//Enumerate which prices cannot be refunded
		if (Array.isArray(model.prices)) {
			model.prices.forEach(function(price) {
				var res = game.resPool.get(price.name);
				if (price.isTemporary || !res.isRefundable(game)) {
					dojo.create("div", {
						className: "desc small",
						innerHTML: $I("btn.sell.res.not.refundable", [res.title])
					}, tooltip);
				}
			});
		}

		return tooltip.outerHTML;
	},

	getTooltipHTML : function(controller, model){
		//Some aspects of the metadata may have changed, so fetch the latest version of the model:
		model = controller.fetchModel(model.options);
		controller.fetchExtendedModel(model);

		return ButtonModernHelper.renderTooltip(controller, model);
	},

	/* Tooltip body of an already fetched (and extended) model */
	renderTooltip : function(controller, model){
		var tooltip = dojo.create("div", { className: "tooltip-inner" }, null);


		if (model.tooltipName) {
			dojo.create("div", {
				innerHTML: model.name,
				className: "tooltip-divider"
			}, tooltip);
		}

		// description
		var descDiv = dojo.create("div", {
			innerHTML: controller.getDescription(model),
			className: "desc"
		}, tooltip);


		if (model.metadata && typeof(model.metadata.isAutomationEnabled) == "boolean"){ //undefined or null don't count here
			dojo.create("div", {
				innerHTML: model.metadata.isAutomationEnabled ? $I("btn.aon.tooltip") : $I("btn.aoff.tooltip"),
				className: "desc small" + (model.metadata.isAutomationEnabled ? " auto-on" : " auto-off")
			}, tooltip);
		}

		if (model.metadata && model.metadata.effects && 
			model.metadata.effects["cathPollutionPerTickProd"] > 0 &&
			controller.game.science.get("chemistry").researched && !controller.game.opts.disablePollution
		){
			dojo.create("div", {
				innerHTML: $I("btn.pollution.tooltip"),
				className: "desc small pollution"
			}, tooltip);
		}

		if (model.metadata && model.metadata.almostLimited){
			dojo.create("div", {
				innerHTML: $I("btn.almostlimited.tooltip"),
				className: "desc small almostlimited"
			}, tooltip);
		}

		var prices = model.priceModels;
		var effects = model.effectModels;
		var flavor = model.flavor;
		if (prices && prices != "" || effects || flavor && flavor != ""){
			dojo.style(descDiv, "paddingBottom", "8px");

			// prices
			if (prices && prices.length){
				dojo.style(descDiv, "borderBottom", "1px solid gray");
				ButtonModernHelper.renderPrices(tooltip, model);	//simple prices
			}

			// effects

			if (effects){
				ButtonModernHelper.renderEffects(tooltip, effects);
			}

			// flavor

			if (flavor && flavor != "") {
				dojo.create("div", {
					innerHTML: flavor,
					className: "flavor",
					style: {
						paddingTop: "20px",
						fontSize: "12px",
						fontStyle: "italic"
				}}, tooltip);
			}

		} else {
			dojo.style(descDiv, "paddingBottom", "4px");
		}

		return tooltip.outerHTML;
	},

	renderPrices : function(tooltip, model){
		var prices = model.priceModels;
		if (!prices.length){
			return;
		}
		for ( var i = 0; i < prices.length; i++){
			var price = prices[i];
			var span = ButtonModernHelper._renderPriceLine(tooltip, price);
		}
	},

	_renderPriceLine : function(tooltip, price) {
		var priceItemNode = dojo.create("div", {
				className: "price-block",
				style : {
					overflow: "hidden"
				}
			}, tooltip);

		var nameSpan = dojo.create("span", { innerHTML: price.title, style: { float: "left", paddingRight: "10px"} }, priceItemNode );

		var priceSpan = dojo.create("span", {
			innerHTML: price.displayValue,
			className: price.hasResources ? "" : "noRes",
			style: {
				float: "right"
			}
		}, priceItemNode );

		if (price.children && price.children.length) {
			for (var i = 0; i < price.children.length; i++ ) {
				var compSpan = this._renderPriceLine(tooltip, price.children[i]);
				for (var k = 0; k < price.children[i].indent; ++k) {
					compSpan.name.innerHTML = "&nbsp;&nbsp;&nbsp;" + compSpan.name.innerHTML;
				}
				//mark unrolled price component as raw
				compSpan.name.className = "rawRes";
			}

		}
		return {name: nameSpan, price: priceSpan};
	},

	renderEffects : function(tooltip, effectsList, hideTitle){
		if (!effectsList || !effectsList.length) {
			return;
		}

		if (!hideTitle){
			dojo.create("div", {
				innerHTML: $I("res.effects") + ":",
				className: "tooltip-divider" + " resEffectsTxt",
				style: {
					textAlign: "center",
					width: "100%",
					borderBottom: "1px solid gray",
					paddingBottom: "4px",
					marginBottom: "8px"
			}}, tooltip);
		}

		//-----------------------------------------

		for (var i = 0; i < effectsList.length; i++) {
			var effectModel = effectsList[i];
			var nameSpan = dojo.create("div", {
				innerHTML: effectModel.displayEffectName + ": " + effectModel.displayEffectValue,
				className: "effectName"
			}, tooltip);
		}
	}
};

/*
 * Restyled button with slightly more sophisticated tooltip mechanism
 */

dojo.declare("com.nuclearunicorn.game.ui.ButtonModern", com.nuclearunicorn.game.ui.Button, {

	afterRender: function(){
		dojo.addClass(this.domNode, "modern");

		this.renderLinks();
		this.attachTooltip(dojo.partial(this.getTooltipHTML(), this.controller, this.model));

		this.buttonContent.title = "";	//no old title for modern buttons :V

		if (this.model.hasResourceHover) {
			dojo.connect(this.domNode, "onmouseover", this,
				dojo.hitch( this, function(){
					this.game.setSelectedObject(this.getSelectedObject(), this.domNode);
				}));
			dojo.connect(this.domNode, "onmouseout", this,
				dojo.hitch( this, function(){
					this.game.clearSelectedObject();
				}));
		}
	},

	getTooltipHTML: function(){
		return ButtonModernHelper.getTooltipHTML;
	},

	attachTooltip: function(htmlProvider) {
		var container = this.domNode;

		UIUtils.attachTooltip(this.game, container, 0, 300, htmlProvider);
	},

	updateTooltip: function(container, tooltip, htmlProvider){
		tooltip.innerHTML = dojo.hitch(this, htmlProvider)();
	},

	renderLinks: function(){
		//do nothing, implement me
	},

	updateLink: function(buttonLink, modelLink) {
		if (buttonLink) {
			if (!modelLink) { //This only ever happens if I mess around with console commands
				dojo.destroy(buttonLink.link);
				return;
			}
			if (buttonLink.link.textContent != modelLink.title) {buttonLink.link.textContent = modelLink.title;}
			if (modelLink.cssClass && buttonLink.link.className != modelLink.cssClass) {buttonLink.link.className = modelLink.cssClass;}
			if (modelLink.tooltip && buttonLink.link.title != modelLink.tooltip) {buttonLink.link.title = modelLink.tooltip;}
			if (modelLink.ariaLabel && buttonLink.link.getAttribute("aria-label") != modelLink.ariaLabel) {
				buttonLink.link.setAttribute("aria-label", modelLink.ariaLabel);
			}
			dojo.style(buttonLink.link, "display", modelLink.visible === undefined || modelLink.visible ? "" : "none");
		}
	},

	getSelectedObject: function(){
		return this.model;
	}
});


var BuildingBtnController = dojo.declare("com.nuclearunicorn.game.ui.BuildingBtnController", ButtonModernController, {

	initModel: function(options) {
		var model = this.inherited("initModel", arguments);
		model.metadata = this.getMetadata(model);
		return model;
	},

	fetchModel: function(options) {
		var model = this.inherited("fetchModel", arguments);
		model.hasSellLink = this.hasSellLink(model);
		model.showSellLink = model.metadata && model.metadata.val && model.hasSellLink;
		var self = this;
		if (typeof(model.metadata.togglableOnOff) != "undefined") {
			model.togglableOnOffLink = {
				title:  model.metadata.on ? $I("btn.on.minor") : $I("btn.off.minor"),
				tooltip: model.metadata.on ? $I("btn.on.tooltip") : $I("btn.off.tooltip"),
				cssClass: model.metadata.on ? "bld-on" : "bld-off",
				ariaLabel: $I("ui.web.aria.labeled", [model.metadata.label, model.metadata.on ? $I("btn.on.tooltip") : $I("btn.off.tooltip")]),
				//reserved for mobile
				//if you remove it one more time I will find where you live
				enabled: model.metadata.val > 0,
				handler: function(btn){
					self.handleTogglableOnOffClick(model);
				}
			};
		}
		if (typeof(model.metadata.isAutomationEnabled) == "boolean" || 
			(model.metadata.stages && typeof(model.metaAccessor.meta.isAutomationEnabled) == "boolean") //stage hack
		) {
			model.toggleAutomationLink = {
				title: model.metadata.isAutomationEnabled ? "A" : "*",
				tooltip: model.metadata.isAutomationEnabled ? $I("btn.aon.tooltip") : $I("btn.aoff.tooltip"),
				ariaLabel: $I("ui.web.aria.labeled", [model.metadata.label, model.metadata.isAutomationEnabled ? $I("btn.aon.tooltip") : $I("btn.aoff.tooltip")]),
				//reserved for mobile
				//if you remove it one more time I will find where you live
				enabled: model.metadata.val > 0,
				cssClass: model.metadata.isAutomationEnabled ? "auto-on" : "auto-off",
				handler: function(btn){
					self.handleToggleAutomationLinkClick(model);
				}
			};
		}
		model.togglable = model.metadata.togglable;
		if (typeof(model.metadata.on) != "undefined") {
			model.on = model.metadata.on;
		}
		model.hasResourceHover = true;
		return model;
	},


	getMetadata: function(model){
		if (model.options.building){
			var meta = this.game.bld.get(model.options.building);
			return meta;
		}
		return null;
	},

	getEffects: function(model){
		return model.metadata.effects;
	},

	getTotalEffects: function(model){
		return model.metadata.totalEffectsCached;
	},

	getNextEffectValue: function(model, effectName) {
		var underlying = model.metadata;
		if (!underlying.updateEffects) {
			return undefined;
		}

		underlying.on++;
		underlying.updateEffects(underlying, this.game);
		this.game.calendar.cycleEffectsBasics(underlying.effects, underlying.name);
		var nextEffectValue = underlying.effects[effectName];
		underlying.on--;
		underlying.updateEffects(underlying, this.game);
		this.game.calendar.cycleEffectsBasics(underlying.effects, underlying.name);
		return nextEffectValue;
	},

	getDescription: function(model){
		var description = model.metadata.description;
		return typeof(description) != "undefined" ? description : "";
	},

	getFlavor: function(model){
		var flavor = model.metadata.flavor;
		return typeof(flavor) != "undefined" ? flavor : "";
	},

	hasSellLink: function(model){
		return false;
	},

	//Called whenever we turn the building on or off.
	//The function was previously empty, so I repurposed it for possible non-proportional calculations.
	metadataHasChanged: function(model) {
		var meta = model.metadata;
		if (meta.calculateEffects){
			meta.calculateEffects(meta, this.game);
			this.game.calendar.cycleEffectsBasics(meta.effects, meta.name); //(Only relevant for space buildings)
		}
	},

	off: function(model, amt) {
		amt = amt || 1;

		var building = model.metadata;
		if (amt > building.on){
			amt = building.on;
		}

		if (building.on >= amt){
			building.on -= amt;
			if (building.stages){
				model.metaAccessor.meta.on -= amt; //stage hack
			}
			this.metadataHasChanged(model);
			this.game.upgrade(building.upgrades);
		}
	},

	offAll: function(model) {
		var building = model.metadata;
		if (building.on){
			building.on = 0;
			if (building.stages){
				model.metaAccessor.meta.on = 0; //stage hack
			}
			this.metadataHasChanged(model);
			this.game.upgrade(building.upgrades);
		}
	},


	on: function(model, amt) {
		amt = amt || 1;


		var building = model.metadata;
		if (amt > building.val - building.on){
			amt = building.val - building.on;
		}

		if (building.on + amt <= building.val ){
			building.on += amt;
			if (building.stages){
				model.metaAccessor.meta.on += amt; //stage hack
			}
			this.metadataHasChanged(model);
			this.game.upgrade(building.upgrades);
		}
	},

	onAll: function(model) {
		var building = model.metadata;
		if (building.on < building.val) {
			building.on = building.val;
			if (building.stages){
				model.metaAccessor.meta.on = building.val; //stage hack
			}
			this.metadataHasChanged(model);
			this.game.upgrade(building.upgrades);
		}
	},

	/**
	 * Returns the number of buildings sold.
	 */
	sell: function(event, model){
		var building = model.metadata;

		// Allow buildings to override sell button with custom actions
		// But, proceed with normal action as well if true returned.
		if (building.canSell) {
			if (!building.canSell(building, this.game)) {
				return 0;
			}
		}

		var start = building.val;
		var end = building.val - 1;
		if (event.ctrlKey || event.metaKey /*osx tears*/) {
			end = Math.max(0, building.val - (this.game.opts.batchSize || 10));
		}
		if (end > 0 && event && event.shiftKey) { //no need to confirm if selling just 1
			end = 0;
			if (this.game.opts.noConfirm) {
				this.sellInternal(model, end, true /*requireSellLink*/);
				return start;
			} else {
				var self = this;
				var amtSold = 0;
				this.game.ui.confirm($("sell.all.confirmation.title"), $I("sell.all.confirmation.msg"), function() {
					amtSold = self.sellInternal(model, end, true /*requireSellLink*/);
				});
				return amtSold;
			}
		} else if (end >= 0) {
			return this.sellInternal(model, end, true /*requireSellLink*/);
		}
	},

	/**
	 * Performs the game-logic of selling a building.
	 * @param model	Object representing the building to be sold.
	 * @param end		Number representing when to stop selling the building.  Expected to be a nonnegative integer.
	 * @param requireSellLink	Boolean.  If true, in between each iteration we check to see if the building has a sell link.
	 * 						If the building doesn't have the sell link, we stop selling at that point.
	 * 						Note that in order to have a sell link, game.opts.hideSell must be false.
	 * 						If this parameter is false, we don't perform such a check & keep selling until we reach end.
	 * 						This feature exists so that Order of the Sun upgrades can have additional requirements
	 * 						for when they can be sold, but also so that those requirements can be bypassed
	 * 						for purposes such as the implementation of the undo feature.
	 * @return The number of buildings actually sold.
	 */
	sellInternal: function(model, end, requireSellLink){
		//Check input parameters for validity.
		if (typeof(requireSellLink) !== "boolean") {
			console.warn("Boolean parameter \"requireSellLink\" was not specified, defaulting to false.");
			requireSellLink = false;
		}

		var counter = 0;
		var building = model.metadata;
		while (building.val > end) {
			this.decrementValue(model);
			counter += 1;

			model.prices = this.getPrices(model);
			this.refund(model);

			if (requireSellLink && !this.hasSellLink(model)) { //religion upgrades can't sell past 1
				break;
			}
		}

		this.metadataHasChanged(model);
		this.game.upgrade(building.upgrades);
		this.game.render();
		return counter;
	},

	decrementValue: function(model) {
		var building = model.metadata;
		if (building)
		{building.val--;}
		if (building.on > building.val){
			building.on = building.val;
		}
	},


	updateVisible: function(model) {
		model.visible = model.metadata.unlocked || this.game.devMode;
	},

	handleTogglableOnOffClick: function(model) {
		var building = model.metadata;

		building.on = building.on ? 0 : building.val;	//legacy safe switch
		this.game.upgrade(building.upgrades);
	},

	handleToggleAutomationLinkClick: function(model) {
		var building = model.metadata;
		building.isAutomationEnabled = !building.isAutomationEnabled;
		this.game.upgrade({buildings: [building.name]});
	}
});

dojo.declare("com.nuclearunicorn.game.ui.BuildingBtn", com.nuclearunicorn.game.ui.ButtonModern, {
	sellHref: null,
	toggleHref: null,

	/**
	 * Render button links like off/on and sell
	 */
	renderLinks: function(){
		var building = this.model.metadata;

		//var sellLinkAdded = false;
		if (this.model.showSellLink){
			if (!this.sellHref){
				this.sellHref = this.addLink({
					title: $I("btn.sell.minor"),
					ariaLabel: $I("ui.web.aria.labeled", [building.label, $I("btn.sell.minor")]),
					handler: function(event) {
						this.sell(event);
					}
				}, dojo.partial(ButtonModernHelper.getSellTooltip, this.game, this.model));
				//var sellLinkAdded = true;
				dojo.addClass(this.domNode, "hasSellLink");
			}
		}

		//--------------- style -------------
		if ((building.val > 9 || building.name.length > 10) && this.model.hasSellLink) {
			//Steamworks and accelerator specifically can be too large when sell button is on
			//(tested to support max 99 bld count)
			dojo.addClass(this.domNode, "small-text");
		}

		//--------------- toggle ------------
		if (typeof(this.model.togglable) != "undefined" && this.model.togglable){
			this.remove = this.addLinkList([
			   {
				id: "off1",
				ariaLabel: $I("ui.web.aria.bld.off", [building.label, 1]),
				title: "-",
				handler: function(){
					this.controller.off(this.model);
				}
			   },
			   {
				id: "off25",
				ariaLabel: $I("ui.web.aria.bld.off", [building.label, 25]),
				title: "-25",
				handler: function(){
					this.controller.off(this.model,25);
				}
			   },
			   {
				id: "offAll",
				ariaLabel: $I("ui.web.aria.bld.off", [building.label, $I("btn.all.minor")]),
				title: "-" + $I("btn.all.minor"),
				handler: function(){
					this.controller.offAll(this.model);
				}
			   }]
			);

			this.add = this.addLinkList([
			   {
				id: "add1",
				ariaLabel: $I("ui.web.aria.bld.on", [building.label, 1]),
				title: "+",
				handler: function(){
					this.controller.on(this.model);
				}
			   },
			   {
				id: "add25",
				ariaLabel: $I("ui.web.aria.bld.on", [building.label, 25]),
				title: "+25",
				handler: function(){
					this.controller.on(this.model,25);
				}
			   },
			   {
				id: "add",
				ariaLabel: $I("ui.web.aria.bld.on", [building.label, $I("btn.all.minor")]),
				title: "+" + $I("btn.all.minor"),
				handler: function(){
					this.controller.onAll(this.model);
				}
			   }]
			);
		}

		if (this.model.togglableOnOffLink){
			this.toggle = this.addLink(this.model.togglableOnOffLink);
		}

		if (this.model.toggleAutomationLink){
			this.toggleAutomation = this.addLink(this.model.toggleAutomationLink);
		}
	},

	sell: function(event){
		this.controller.sell(event, this.model);
	},

	update: function(){
		this.inherited(arguments);

		//we are calling update before render, panic flee;
		//avoid updating model for hidden buttons (it adds up at scale pretty quickly)
		if (!this.buttonContent || !this.model.visible){
			return;
		}

		var building = this.model.metadata;
		if (!building) {
			//Everything else we want to do here depends on the building property.
			//If we don't have that, then skip
			return;
		}
		if (building.val){
			// -------------- sell ----------------
			if (this.sellHref){
				dojo.style(this.sellHref.link, "display", (building.val > 0) ? "" : "none");
			}

			//--------------- style -------------
			if (building.val > 9) {
				dojo.style(this.domNode,"font-size","90%");
			}

			if (this.toggle || this.remove || this.add) {
				dojo.toggleClass(this.domNode, "bldlackResConvert", !!building.lackResConvert && building.on > 0);
				dojo.toggleClass(this.domNode, "bldEnabled", !building.lackResConvert && building.on > 0);
			}

			//--------------- toggle ------------
			if (this.add) {
				dojo.toggleClass(this.add["add1"].link, "enabled", building.on < building.val);
			}
			this.updateLink(this.toggle, this.model.togglableOnOffLink);
		}
		//Update this specific link even if there are 0 of the building in question:
		this.updateLink(this.toggleAutomation, this.model.toggleAutomationLink);
	}
});

dojo.declare("com.nuclearunicorn.game.ui.BuildingStackableBtnController", BuildingBtnController, {
	defaults: function(){
		var result = this.inherited("defaults", arguments);
		result.simplePrices = false;
		result.multiplyEffects = true;
		return result;
	},

	getName: function(model){
		var meta = model.metadata;

		var label = "<div class=\"label\"><span class=\"label-content\">" + meta.label + "</span></div>";

		var amtClass = "amt";
		if (meta.val >= 10000){
			amtClass = "amt small";
		}

		if (!meta.val) {
			return label;
		} else if (meta.noStackable){
			return label + "<div>" + $I("btn.complete") + "</div>";
		} else if (meta.togglableOnOff){
			return label + "<div class=\"amt\">(" + meta.val + ")</div>";
		} else if (meta.togglable && meta.on != meta.val) {
			//do not display redundand 1000/1000 to save real estate
			return label + "<div class=\"" + amtClass + "\">(" + meta.on + "/" + meta.val + ")</div>";
		} else {
			return label + "<div class=\"amt\">(" + meta.on + ")</div>";
		}
	},

	getPrices: function(model){
		var meta = model.metadata;
        var ratio = meta.priceRatio || 1;
        var prices = [];
		var pricesDiscount = this.game.getLimitedDR((this.game.getEffect(meta.name + "CostReduction")), 1);
		var priceModifier = 1 - pricesDiscount;

		if (meta.priceRules) {
			for (var i = 0; i < meta.prices.length; i++){
				var resPriceDiscount = this.game.getEffect(meta.prices[i].name + "CostReduction");
				resPriceDiscount = this.game.getLimitedDR(resPriceDiscount, 1);
				var resPriceModifier = 1 - resPriceDiscount;
				var resourcePriceRatio = meta.prices[i].priceRatio || ratio;
				prices.push({
					val: meta.prices[i].val * Math.pow(resourcePriceRatio, meta.val) * resPriceModifier * priceModifier,
					name: meta.prices[i].name
				});
        	}
			return prices;
		}
        for (var i = 0; i < meta.prices.length; i++){
			var resPriceDiscount = this.game.getEffect(meta.prices[i].name + "CostReduction");
			resPriceDiscount = this.game.getLimitedDR(resPriceDiscount, 1);
			var resPriceModifier = 1 - resPriceDiscount;
            prices.push({
            	val: meta.prices[i].val * Math.pow(ratio, meta.val) * resPriceModifier * priceModifier,
            	name: meta.prices[i].name
			});
        }
        return prices;
    },




	updateEnabled: function(model){
		this.inherited(arguments);
		var meta = model.metadata;
		// Beginning with exceptions
		if (typeof(meta.limitBuild) == "number" && meta.limitBuild <= meta.val) {
			model.enabled = false;
		} else if (!meta.on || meta.on && !meta.noStackable) {
			// do nothing
		} else if (meta.on && meta.noStackable){
			model.enabled = false;
		}

	},

	/**
	 * @returns BuyResultOperation
	 * 
	 * where BuyResultOperation is {
	 * 	itemBought: boolean
	 *  reason: string
	 *  def?: Thenable<BuyResultOperation>
	 * }
	 * 
	 * buyItem will return {reason: "require-confirmation"} and a deferred object that will be resolved when user confirms the choice
	 * def objects can chain
	 */
	
	buyItem: function(model, event, buyType) {
		if (this.game.isReadOnly()) {
			return {
				itemBought: false,
				reason: "read-only"
			};
		}
		if (event && event.shiftKey){
			buyType = "all";
		}

		var isInDevMode = this.game.devMode;
		if (!this.hasResources(model) && !isInDevMode) {
			return {
				itemBought: false,
				reason: "cannot-afford"
			};
		}
		if (!model.enabled && !isInDevMode) {
			//Give a more detailed reason of why we can't buy it at this time:
			var whyArentWeEnabled = "not-enabled"; //(default reason--unspecified)
			var meta = model.metadata;
			if (typeof(meta.limitBuild) == "number" && meta.limitBuild <= meta.val) {
				whyArentWeEnabled = "already-bought";
			} else if (meta.on && meta.noStackable){
				whyArentWeEnabled = "already-bought";
			}
			return {
				itemBought: false,
				reason: whyArentWeEnabled
			};
		}
		if (model.metadata.almostLimited && this.game.time.queue.respectAutocracy && event.boughtByQueue){
			return {
				itemBought: false,
				reason: "respect-autocracy"
			};
        }
		//Else, we meet all the requirements for being able to buy this item:
		var meta = model.metadata;
		if (this.game.ironWill && meta.effects && meta.effects["maxKittens"] > 0 && this.game.science.get("archery").researched) {
			//Show a confirmation message if we're building something that would break Iron Will mode.
			var def = new dojo.Deferred();
			var self = this;
			this.game.ui.confirm("", $I("iron.will.break.confirmation.msg"), function() {
				var _defResult = self._buyItem_step2(model, event);
				def.callback(_defResult);
			}, function() {
				def.callback({
					itemBought: false,
					reason: "player-denied"
				});
			});
			return {
				itemBought: false,
				reason: "require-confirmation",
				def: def
			};
		} else {
			return this._buyItem_step2(model, event, buyType);
		}
	},
	

	buyItemAll: function(model, event, callback){
		return this.buyItem(model, event, "all" /*isBuyAll*/);
	},

	_buyItem_step2: function(model, event, buyType) {
		if (!event) { event = {}; /*event is an optional parameter*/ }
		//This is what we pass to the callback function if we succeed:
		var resultIfBuySuccessful = this.game.devMode ? "dev-mode" : "paid-for";

		var meta = model.metadata;
		if (!meta.noStackable && buyType == "all") {
			var maxBld = 10000;
			if (this.game.opts.noConfirm) {
				this.build(model, maxBld);
				return {
					itemBought: true,
					reason: resultIfBuySuccessful
				};
			} else {
				var self = this;
				var def = new dojo.Deferred();
				this.game.ui.confirm($I("construct.all.confirmation.title"), $I("construct.all.confirmation.msg"), function() {
					self.build(model, maxBld);
					def.callback({
						itemBought: true,
						reason: resultIfBuySuccessful
					});
				}, function() {
					def.callback({
						itemBought: false,
						reason: "player-denied"
					});
				});
				return {
					itemBought: false,
					reason: "require-confirmation",
					def: def
				};
			}
		} else if (!meta.noStackable && (event.ctrlKey || event.metaKey /*osx tears*/)) {
			this.build(model, this.game.opts.batchSize || 10);
			return {
				itemBought: true,
				reason: resultIfBuySuccessful
			};
		} else {
            this.build(model, 1);
			return {
				itemBought: true,
				reason: resultIfBuySuccessful
			};
        }
	},

	/**
	 * Ultimate entry point to building construction
	 * @param {*} model 
	 * @param {*} maxBld 
	 * 
	 */
	build: function(model, maxBld){
		var meta = model.metadata;
		var counter = 0;
		if (typeof meta.limitBuild == "number" && meta.limitBuild - meta.val < maxBld){
			maxBld = meta.limitBuild - meta.val;
		}

		
        if (!model.enabled && !this.game.devMode){
			return 0;
		}
		
		while ((this.game.devMode || this.hasResources(model)) && maxBld > 0){
			this.incrementValue(model);
			this.payPrice(model);

			counter++;
			maxBld--;
		}
		
		if (!counter){
			return 0;
		}

		if (counter > 1) {
			this.game.msg($I("construct.all.msg", [meta.label, counter]), "notice");
		}

		if (meta.breakIronWill) {
			this.game.ironWill = false;
			var liberty = this.game.science.getPolicy("liberty");
			liberty.calculateEffects(liberty, this.game);
			var zebraOutpostMeta = this.game.bld.getBuildingExt("zebraOutpost").meta;
			zebraOutpostMeta.calculateEffects(zebraOutpostMeta, this.game);
			zebraOutpostMeta.jammed = false;
			this.game.upgrade({
				policies: ["sharkRelationsBotanists"],
				upgrades: ["huntingArmor", "bolas", "compositeBow"]
			});
			this.game.diplomacy.onLeavingIW();
		}

		if (meta.unlocks) {
			this.game.unlock(meta.unlocks);
		}

		if (meta.calculateEffects){
			meta.calculateEffects(meta, this.game);
			this.game.calendar.cycleEffectsBasics(meta.effects, meta.name); //(Only relevant for space buildings)
		}
		if (meta.unlockScheme && meta.val >= meta.unlockScheme.threshold) {
			this.game.ui.unlockScheme(meta.unlockScheme.name);
		}

		if (meta.upgrades) {
			if (meta.updateEffects) {
				meta.updateEffects(meta, this.game);
			}
			this.game.upgrade(meta.upgrades);
		}

		return counter;
    },

    incrementValue: function(model) {
		var meta = model.metadata;
		var allOff = meta.val > 0 && meta.on == 0;
		meta.val++;
		meta.on++;

		// don't turn on the new building if it's .togglable or .togglableOnOff, you already built at least 1, and all were off before,
		// or if it's .togglableOnOff, it's your first, and you don't have paragon
		// (because steamworks isn't useful without upgrades so we don't want to confuse new players)
		if ((meta.togglableOnOff && (allOff || (meta.val == 1 && this.game.resPool.get("paragon").value == 0))) ||
			(meta.togglable && allOff)) {
            meta.on--;
        }
	}
});


dojo.declare("com.nuclearunicorn.game.ui.BuildingStackableBtn", com.nuclearunicorn.game.ui.BuildingBtn, {
	onClick: function(event){
		this.inherited(arguments);
		//recalculate storage caps before re-rendering, or the new buttons see stale limits
		this.game.updateCaches();
		this.game.render();
	}

});

dojo.declare("com.nuclearunicorn.game.ui.BuildingNotStackableBtnController", BuildingBtnController, {

	getDescription: function(model){
		var meta = model.metadata;
		if (meta.effectDesc && meta.researched){
			return this.inherited("getDescription", arguments) + "<br>" + $I("res.effect") + ": " + meta.effectDesc;
		} else {
			return this.inherited("getDescription", arguments);
		}
	},

	getName: function(model){
		var meta = model.metadata;
		var label = "<div class=\"label\"><span class=\"label-content\">" + meta.label + "</span></div>";	
		if (meta.researched){
			return label + "<div>" + $I("btn.complete.capital") + "</div>";
		} else {
			return label;
		}
	},

	getPrices: function(model) {
		return $.extend(true, [], model.metadata.prices); // Create a new array to keep original values
	},

	updateEnabled: function(model){
		this.inherited(arguments);
		if (model.metadata.researched){
			model.enabled = false;
		}
	},

	buyItem: function(model, event, callback) {
		if (this.game.isReadOnly()) {
			return {
				itemBought: false,
				reason: "read-only"
			};
		}
		var isInDevMode = this.game.devMode;
		if (model.metadata.researched && !isInDevMode) {
			return {
				itemBought: false,
				reason: "already-bought"
			};
		}
		if (!this.hasResources(model) && !isInDevMode) {
			return {
				itemBought: false,
				reason: "cannot-afford"
			};
		}
		//Else, we can buy it:
		this.payPrice(model);
		this.onPurchase(model);
		
		this.game.render();
		return {
			itemBought: true,
			reason: (isInDevMode ? "dev-mode" : "paid-for")
		};
	},

	onPurchase: function(model){
		var meta = model.metadata;
		meta.researched = true;

		if (meta.handler){
			meta.handler(this.game, meta);
		}

		if (meta.unlocks) {
			this.game.unlock(meta.unlocks);
		}

		if (meta.upgrades) {
			this.game.upgrade(meta.upgrades);
		}
	}
});

dojo.declare("com.nuclearunicorn.game.ui.BuildingResearchBtn", com.nuclearunicorn.game.ui.BuildingBtn, {

});

dojo.declare("com.nuclearunicorn.game.ui.Spacer", null, {

	title: "",

	constructor: function(title){
		this.title = title;
	},

	render: function(container){
		dojo.create("div", { innerHTML: this.title, className: "spacer", role: "heading", "aria-level": 3}, container);
	},

	update: function(){
	}
});


dojo.declare("com.nuclearunicorn.game.ui.ContentRowRenderer", null, {
	twoRows: false,	//by default every tab/panel has one row only

	/** @type {HTMLElement} */
	leftRow: /** @type {any} */ (null),
	/** @type {HTMLElement} */
	rightRow: /** @type {any} */ (null),
	/** @type {HTMLElement} */
	content: /** @type {any} */ (null),

	initRenderer: function(content){
		this.content = content;

		if (this.twoRows){
			var table = dojo.create("table", {
				cellpadding: "0",
				cellspacing: "0",
				style: { width: "100%"}
			}, content);
			var tr = dojo.create("tr", {}, table);
			this.leftRow  = dojo.create("td", {style:{verticalAlign: "top"}}, tr);
			this.rightRow = dojo.create("td", {style:{verticalAlign: "top"}}, tr);
		}
	},

	/**
	 * Get a DOM Node container for an array element with a given index, starting with 0
	 */
	getElementContainer: function(id){
		if (!this.twoRows){
			return this.content;
		}

		if (id % 2 == 0){
			return this.leftRow;
		} else {
			return this.rightRow;
		}
	}
});

dojo.declare("mixin.IGameAware", null, {
	/** @type {GamePage} */
	game: /** @type {any} */ (null),

	setGame: function(game){
		this.game = game;
	}
});

dojo.declare("mixin.IChildrenAware", null, {
	/** @type {any[]} */
	children: /** @type {any} */ (null),

	constructor: function(){
		this.children = [];
	},

	addChild: function (child) {
		if (!child) {
			throw "Child can't be null";
		}
		this.children.push(child);
	},

	render: function(container){
		dojo.forEach(this.children, function(e, i){
			e.render(container);
		});
	},

	update: function(){
		dojo.forEach(this.children, function(e, i){ e.update(); });
	}
});
/**
 * Collapsible panel for a tab
 */
dojo.declare("com.nuclearunicorn.game.ui.Panel", [com.nuclearunicorn.game.ui.ContentRowRenderer, mixin.IChildrenAware], {
	/** @type {GamePage} */
	game: /** @type {any} */ (null),

	collapsed: false,
	visible: true,
	name: "",

	panelDiv: null,


	//------ collapse ------
	toggle: null,
	contentDiv: null,

	constructor: function(name, tabManager){
		this.name = name;
		if (tabManager){
			tabManager.registerPanel(name, this);
		}
	},

	render: function(container){
		var panel = dojo.create("div", {
			className: "panelContainer",
			style: {
				display: this.visible ? "" : "none"
			}
		},
		container);

		this.toggle = dojo.create("div", {
			innerHTML: this.collapsed ? "+" : "-",
			tabIndex: 0,
			role: "button",
			"aria-expanded": this.collapsed ? "false" : "true",
			className: "toggle" + (this.collapsed ? " collapsed" : ""),
			style: {
				float: "right"
			}
		}, panel);

		this.title = dojo.create("div", {
			innerHTML: this.name,
			className: "title",
			role: "heading",
			"aria-level": 2
		}, panel);
		//otherwise the toggle reads as "minus"
		this.toggle.setAttribute("aria-label", this.title.textContent || "");

		this.contentDiv = dojo.create("div", {
			className: "container",
			style: {
				display: this.collapsed ? "none" : ""
			}
		}, panel);

		dojo.connect(this.toggle, "onclick", this, function(){
			this.collapse(!this.collapsed);
		});
		dojo.connect(this.toggle, "onkeypress", this, "onKeyPress");

		this.panelDiv = panel;

		/*
		 *	Render all children, probably not a best thing from architectual point of view
		 */
		this.inherited(arguments, [this.contentDiv] /* dojo majic */);

		return this.contentDiv;
	},


	onKeyPress: function(event){
		if (event.key == "Enter" || event.key == " "){
			event.preventDefault();
			this.collapse(!this.collapsed);
		}
	},

	collapse: function(isCollapsed){
		this.collapsed = isCollapsed;

		$(this.contentDiv).toggle(!isCollapsed);
		this.toggle.innerHTML = isCollapsed ? "+" : "-";
		this.toggle.setAttribute("aria-expanded", isCollapsed ? "false" : "true");

		this.onToggle(isCollapsed);
		var hasClassCollapsed = dojo.hasClass(this.toggle, "collapsed");
		if (isCollapsed && !hasClassCollapsed){
			dojo.addClass(this.toggle, "collapsed");			
		} else if (!isCollapsed && hasClassCollapsed) {
			dojo.removeClass(this.toggle, "collapsed");			
		}
	},

	onToggle: function(isCollapsed){
		//subscribe me!
	},

	setVisible: function(visible){
		this.visible = visible;
		if (this.panelDiv){
			$(this.panelDiv).toggle(visible);
		}
	},

	update: function(){
		this.inherited(arguments);
	},

	setGame: function(game){
		this.game = game;
	}
});

/**
 * Tab
*/
dojo.declare("com.nuclearunicorn.game.ui.tab", [com.nuclearunicorn.game.ui.ContentRowRenderer, mixin.IChildrenAware], {

	game: 		null,
	buttons: 	null,

	tabId: 		null,
	tabName: 	null,
	domNode:  null,
	visible: 	true,

	constructor: function(opts, game){
		this.tabName = opts.name;
		this.tabId = opts.id;
		this.buttons = [];

		this.game = game;
	},

	render: function(tabContainer){
		this.inherited(arguments);
		this.initRenderer(tabContainer);
	},

	update: function(){
		this.inherited(arguments);

		/*--------------------------
		Todo: this stuff is really deprecated, move it to the BLDv2 tab?
		---------------------------*/
		for (var i = 0; i < this.buttons.length; i++){
			var button = this.buttons[i];
			button.update();
		}
	},

	updateTab: function(){
	},

	/*--------------------------
	 This stuff is deprecated to
	 ---------------------------*/
	addButton:function(button){
		button.game = this.game;
		button.tab = this;
		this.buttons.push(button);
	}
});

/**
 * TODO: return offset from a htmlProvider.
 * Ideally it should be some structure like
 * {
 * 	x,
 * 	y,
 * 	html
 * }
 */
var UIUtils = {
	/**
	 * Verify if html is actually different before setting innerHTML
	 * innerHTML write is a heavy operation even if you update it to the identical string, 
	 * cause it causes reparse and cascade DOM update
	 * @param {HTMLElement & {_html?: string}} node
	 * @param {string} html
	 */
	setHTML: function(node, html) {
		if (node._html != html) {
			node.innerHTML = node._html = html;
		}
	},

	attachTooltip: function(game, container, topPosition, leftPosition, htmlProvider) {
		var gameNode = dojo.byId("game");
		var tooltip = dojo.byId("tooltip");

		var showTooltip = function (e) {
			e.stopPropagation();
			game.tooltipUpdateFunc = function(){
				tooltip.innerHTML = dojo.hitch(game, htmlProvider)();
			};
			game.tooltipUpdateFunc();

			game.tooltipOwnerDomNode = container;

			var pos = $(container).offset();

			// Compensate tooltip position for game container offset.
			var posGame = $(gameNode).offset();
			pos.top -= posGame.top;
			pos.left -= posGame.left;

			pos.top += topPosition;
			pos.left += leftPosition;

			// Prevent tooltip from leaving the window area
			// The 25 here is an arbitrary padding, so that the tooltip doesn't sit right on the window edge.
			var maxTooltipTop = $(window).scrollTop() + $(window).height() - $(tooltip).outerHeight() - 25;
			var maxTooltipLeft = $(window).scrollLeft() + $(window).width() - $(tooltip).outerWidth() - 25;

			// Keep position inside expected bounds.
			pos.top = Math.min(pos.top, maxTooltipTop);
			pos.left = Math.min(pos.left, maxTooltipLeft);

			dojo.style(tooltip, "top", pos.top + "px");
			dojo.style(tooltip, "left", pos.left + "px");

			if (tooltip.innerHTML) {
				dojo.style(tooltip, "display", "");
			}
		};

		dojo.connect(container, "onmouseover", this, showTooltip);

		dojo.connect(container, "onmouseout", this, function(){
			UIUtils.hideTooltip(game);
		});

		//#tooltip is the aria-describedby target, so fill it on focus; show the popup to keyboard users only
		container.addEventListener("focusin", function(e){
			tooltip.innerHTML = dojo.hitch(game, htmlProvider)();
			if (UIUtils.isKeyboardNav) {
				showTooltip(e);
			} else {
				e.stopPropagation();
			}
		});
		container.addEventListener("focusout", function(){
			UIUtils.hideTooltip(game);
		});

		return htmlProvider;
	},
	hideTooltip: function(game){
		game.tooltipUpdateFunc = null;
		game.tooltipOwnerDomNode = null;
		dojo.style(dojo.byId("tooltip"), "display", "none");
	},

	/* True while the player drives the UI with the keyboard, false after a mouse/touch press */
	isKeyboardNav: false,

	/* Speaks text through the polite live region; a fresh node each time so a repeated message is read again */
	announce: function(text){
		var region = document.getElementById("a11yAnnouncer");
		if (region) {
			var msg = document.createElement("div");
			msg.textContent = text;
			region.replaceChildren(msg);
		}
	},

	/* Child-index path from container to the focused element, to refocus it after a full re-render */
	captureFocus: function(container){
		var el = /** @type {Element|null} */ (document.activeElement);
		if (!el || el == container || !container.contains(el)) {
			return null;
		}
		var path = [];
		for (; el && el != container; el = el.parentElement) {
			path.unshift(Array.prototype.indexOf.call(/** @type {Element} */ (el.parentElement).children, el));
		}
		return path;
	},

	restoreFocus: function(container, path){
		var el = path && container;
		for (var i = 0; el && i < path.length; i++) {
			el = el.children[path[i]];
		}
		if (el && el != container) {
			el.focus({preventScroll: true});
		}
	}
};
