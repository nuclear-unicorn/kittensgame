/**
 * Weird cat science
 */
dojo.declare("classes.managers.ScienceManager", com.nuclearunicorn.core.TabManager, {

	game: null,

	hideResearched: false,
	policyToggleBlocked: false,
	policyToggleResearched: false,

	//list of technologies
	techs:[{
		name: "calendar",
		label: $I("science.calendar.label"),
		description: $I("science.calendar.desc"),
		effectDesc: $I("science.calendar.effectDesc"),
		prices: [{name : "science", val: 30}],
		unlocks: {
			tabs: ["time"],
			tech: ["agriculture"]
		},
        flavor: $I("science.calendar.flavor")

	}, {
		name: "agriculture",
		label: $I("science.agriculture.label"),
		description: $I("science.agriculture.desc"),
		effectDesc: $I("science.agriculture.effectDesc"),
		prices: [{name : "science", val: 100}],
		unlocks: {
			buildings: ["barn"],
			jobs: ["farmer"],
			tech: ["mining", "archery"],
			tabs: ["queue"],
		},
        flavor: $I("science.agriculture.flavor")
	}, {
		name: "archery",
		label: $I("science.archery.label"),
		description: $I("science.archery.desc"),
		effectDesc: $I("science.archery.effectDesc"),
		prices: [{name : "science", val: 300}],
		unlocks: {
			buildings: ["zebraOutpost", "zebraWorkshop", "zebraForge"],
			jobs: ["hunter"],
			tech: ["animal"]
		},
		flavor: $I("science.archery.flavor")
	}, {
		name: "mining",
		label: $I("science.mining.label"),
		description: $I("science.mining.desc"),
		effectDesc: $I("science.mining.effectDesc"),
		prices: [{name : "science", val: 500}],
		unlocks: {
			buildings: ["mine", "workshop"],
			tech: ["metal"],
			upgrades: ["bolas"]
		},
		flavor: $I("science.mining.flavor")
	}, {
		name: "metal",
		label: $I("science.metal.label"),
		description: $I("science.metal.desc"),
		effectDesc: $I("science.metal.effectDesc"),
		prices: [{name : "science", val: 900}],
		unlocks: {
			buildings: ["smelter"],
			upgrades: ["huntingArmor", "prospecting"]
		}
	},
	{
		name: "animal",
		label: $I("science.animal.label"),
		description: $I("science.animal.desc"),
		effectDesc: $I("science.animal.effectDesc"),
		prices: [{name : "science", val: 500}],	//mostly does nothing, so price is lower
		unlocks: {
			buildings: ["pasture", "unicornPasture"],
			tech: ["civil", "math", "construction"]
			//crafts: ["leather"]
		}
	}, {
		/*==============	NOT USED ANYMORE   ============*/
		name: "brewery",
		label: $I("science.brewery.label"),
		description: $I("science.brewery.desc"),
		effectDesc: $I("science.brewery.effectDesc"),
		prices: [{name : "science", val: 1200 }]
	},
	//--------------------------------------------------
	{
		name: "civil",
		label: $I("science.civil.label"),
		description: $I("science.civil.desc"),
		effectDesc: $I("science.civil.effectDesc"),
		prices: [{name : "science", val: 1500}],
		unlocks: {
			tech: ["currency"]	//currency
		},
		flavor: $I("science.civil.flavor")
	}, {
		name: "math",
		label: $I("science.math.label"),
		description: $I("science.math.desc"),
		effectDesc: $I("science.math.effectDesc"),
		prices: [{name : "science", val: 1000}],
		unlocks: {
			tabs: ["stats"],
			buildings: ["academy"],
			upgrades: ["celestialMechanics"]
		},
		flavor: $I("science.math.flavor")
	}, {
		name: "construction",
		label: $I("science.construction.label"),
		description: $I("science.construction.desc"),
		effectDesc: $I("science.construction.effectDesc"),
		prices: [{name : "science", val: 1300}],
		effects: {
			"queueCap": 1
		},
		unlocks: {
			buildings: ["logHouse", "warehouse", "lumberMill", "ziggurat"],
			tech: ["engineering"],
			upgrades: ["compositeBow", "advancedRefinement", "reinforcedSaw"]
		},
		flavor: $I("science.construction.flavor")
	}, {
		name: "engineering",
		label: $I("science.engineering.label"),
		description: $I("science.engineering.desc"),
		effectDesc: $I("science.engineering.effectDesc"),
		prices: [{name : "science", val: 1500}],
		unlocks: {
			buildings: ["aqueduct"],
			tech: ["writing"],
            policies: ["stripMining", "clearCutting", "environmentalism"],
		}
	}, {
		name: "currency",
		label: $I("science.currency.label"),
		description: $I("science.currency.desc"),
		effectDesc: $I("science.currency.effectDesc"),
		prices: [{name : "science", val: 2200}],
		unlocks: {
			buildings: ["tradepost"],
            policies: ["diplomacy", "isolationism"],
			upgrades: ["goldOre", "topCatDiplomacy"]
		}
	}, {
		name: "writing",
		label: $I("science.writing.label"),
		description: $I("science.writing.desc"),
		effectDesc: $I("science.writing.effectDesc"),
		prices: [{name : "science", val: 3600}],
		unlocks: {
			buildings: ["amphitheatre"],
			tech: ["philosophy", "machinery", "steel"],
			policies: ["liberty", "tradition"],
			upgrades: ["register"],
			crafts: ["parchment", "manuscript"]
		},
		flavor: $I("science.writing.flavor")
	}, {
		name: "philosophy",
		label: $I("science.philosophy.label"),
		description: $I("science.philosophy.desc"),
		effectDesc: $I("science.philosophy.effectDesc"),
		prices: [{name : "science", val: 9500}],
		unlocks: {
			buildings: ["temple"],
			tech: ["theology"],
            policies: ["stoicism", "epicurianism"],
			crafts: ["compedium"]
		},
		flavor: $I("science.philosophy.flavor")
	}, {
		name: "machinery",
		label: $I("science.machinery.label"),
		description: $I("science.machinery.desc"),
		effectDesc: $I("science.machinery.effectDesc"),
		prices: [{name : "science", val: 15000}],
		unlocks: {
			buildings: ["steamworks"],
			crafts: ["gear"],
			upgrades: ["printingPress", "factoryAutomation", "crossbow"]
		}
	}, {
		name: "steel",
		label: $I("science.steel.label"),
		description: $I("science.steel.desc"),
		effectDesc: $I("science.steel.effectDesc"),
		prices: [{name : "science", val: 12000}],
		unlocks: {
			upgrades: ["deepMining", "coalFurnace", "combustionEngine",
						"reinforcedWarehouses", "steelAxe", "steelArmor"],
			crafts: ["steel"]
		}
	}, {
		name: "theology",
		label: $I("science.theology.label"),
		description: $I("science.theology.desc"),
		effectDesc: $I("science.theology.effectDesc"),
		prices: [
			{name : "science", val: 20000},
			{name: 	"manuscript", val: 35}
		],
		unlocks: {
			jobs: ["priest"],
			tech: ["astronomy", "cryptotheology"]
		},
		upgrades: {
			buildings: ["temple"]
		},
        flavor: $I("science.theology.flavor")
	}, {
		name: "astronomy",
		label: $I("science.astronomy.label"),
		description: $I("science.astronomy.desc"),
		effectDesc: $I("science.astronomy.effectDesc"),
		prices: [
			{name : "science", val: 28000},
			{name: 	"manuscript", val: 65}
		],
		unlocks: {
			buildings: ["observatory"],
			tech: ["navigation"],
			policies: ["knowledgeSharing", "culturalExchange", "bigStickPolicy", "cityOnAHill"]
        }
	}, {
		name: "navigation",
		label: $I("science.navigation.label"),
		description: $I("science.navigation.desc"),
		effectDesc: $I("science.navigation.effectDesc"),
		prices: [
			{name : "science", val: 35000},
			{name: 	"manuscript", val: 100}
		],
		unlocks: {
			buildings: ["harbor"],
			tech: ["physics", "archeology", "architecture"],
			upgrades: ["caravanserai", "cargoShips", "astrolabe",
						"titaniumMirrors", "titaniumAxe"],
			crafts: ["ship"]
		}
	}, {
		name: "architecture",
		label: $I("science.architecture.label"),
		description: $I("science.architecture.desc"),
		effectDesc: $I("science.architecture.effectDesc"),
		prices: [
			{name : "science", val: 42000},
			{name: 	"compedium", val: 10}
		],
		unlocks: {
			buildings: ["mansion", "mint"],
			tech: ["acoustics"]
		},
		flavor: $I("science.architecture.flavor")
	}, {
		name: "physics",
		label: $I("science.physics.label"),
		description: $I("science.physics.desc"),
		effectDesc: $I("science.physics.effectDesc"),
		prices: [
			{name : "science", val: 50000},
			{name: 	"compedium", val: 35}
		],
		unlocks: {
			tech: ["chemistry", "electricity", "metaphysics"],
			upgrades: ["pneumaticPress", "pyrolysis", "steelSaw"],
			crafts: ["blueprint"]
		}
	}, {
		name: "metaphysics",
		label: $I("science.metaphysics.label"),
		description: $I("science.metaphysics.desc"),
		effectDesc: $I("science.metaphysics.effectDesc"),
		prices: [
			{name: 	"unobtainium", val: 5},
			{name : "science", val: 55000}
		],
	}, {
		name: "chemistry",
		label: $I("science.chemistry.label"),
		description: $I("science.chemistry.desc"),
		effectDesc: $I("science.chemistry.effectDesc"),
		prices: [
			{name : "science", val: 60000},
			{name: 	"compedium", val: 50}
		],
		unlocks: {
			buildings: ["calciner", "oilWell"],
			upgrades: ["alloyAxe", "alloyArmor", "alloyWarehouses", "alloyBarns"],
			crafts: ["alloy"]
		}
	}, {
		name: "acoustics",
		label: $I("science.acoustics.label"),
		description: $I("science.acoustics.desc"),
		effectDesc: $I("science.acoustics.effectDesc"),
		prices: [
			{name : "science", val: 60000},
			{name: 	"compedium", val: 60}
		],
		unlocks: {
			buildings: ["chapel"],
			tech: ["drama"]
		}
	}, {
		name: "drama",
		label: $I("science.drama.label"),
		description: $I("science.drama.desc"),
		effectDesc: $I("science.drama.effectDesc"),
		prices: [
			{name : "science", val: 90000},
			{name: 	"parchment", val: 5000}
		],
		unlocks: {
			buildings: ["brewery"]
		}
	},{
		name: "archeology",
		label: $I("science.archeology.label"),
		description: $I("science.archeology.desc"),
		effectDesc: $I("science.archeology.effectDesc"),
		prices: [
			{name : "science", val: 65000},
			{name: 	"compedium", val: 65}
		],
		unlocks: {
			buildings: ["quarry"],
			jobs: ["geologist"],
			tech: ["biology"],
			upgrades:["geodesy"],
			zebraUpgrades: ["minerologyDepartment"]
		},
		flavor: $I("science.archeology.flavor")
	}, {
		name: "electricity",
		label: $I("science.electricity.label"),
		description: $I("science.electricity.desc"),
		effectDesc: $I("science.electricity.effectDesc"),
		prices: [
			{name : "science", val: 75000},
			{name: 	"compedium", val: 85}
		],
		unlocks: {
			buildings: ["magneto"],
			tech: ["industrialization"]
		},
		flavor: $I("science.electricity.flavor")
	}, {
		name: "biology",
		label: $I("science.biology.label"),
		description: $I("science.biology.desc"),
		effectDesc: $I("science.biology.effectDesc"),
		prices: [
			{name : "science", val: 85000},
			{name: 	"compedium", val: 100}
		],
		unlocks: {
			buildings: ["biolab"],
			crafts: ["plastic"],
			upgrades: ["petri"],
			tech: ["biochemistry"]
		},
		flavor: $I("science.biology.flavor")
	}, {
		name: "biochemistry",
		label: $I("science.biochemistry.label"),
		description: $I("science.biochemistry.desc"),
		effectDesc: $I("science.biochemistry.effectDesc"),
		prices: [
			{name : "science", val: 145000},
			{name: 	"compedium", val: 500}
		],
		unlocks: {
			tech: ["genetics"],
			upgrades: ["biofuel"]
		},
		flavor: $I("science.biochemistry.flavor")
	}, {
		name: "genetics",
		label: $I("science.genetics.label"),
		description: $I("science.genetics.desc"),
		effectDesc: $I("science.genetics.effectDesc"),
		prices: [
			{name : "science", val: 190000},
			{name: 	"compedium", val: 1500}
		],
		unlocks: {
			upgrades: ["unicornSelection", "gmo"]
		},
		flavor: $I("science.genetics.flavor")
	}, {
		name: "industrialization",
		label: $I("science.industrialization.label"),
		description: $I("science.industrialization.desc"),
		effectDesc: $I("science.industrialization.effectDesc"),
		prices: [
			{name : "science", val: 100000},
			{name: 	"blueprint", val: 25}
		],
		unlocks: {
			tech: ["mechanization", "metalurgy", "combustion"],
			upgrades: ["barges", "advancedAutomation", "logistics"],
			policies: ["sustainability", "fullIndustrialization"]
		}
	}, {
		name: "mechanization",
		label: $I("science.mechanization.label"),
		description: $I("science.mechanization.desc"),
		effectDesc: $I("science.mechanization.effectDesc"),
		prices: [
			{name : "science", val: 115000},
			{name: 	"blueprint", val: 45}
		],
		unlocks: {
			buildings: ["factory"],
			jobs: ["engineer"],
			tech: ["electronics"],
			upgrades: ["pumpjack", "strenghtenBuild"],
			crafts: ["concrate"]
		}
	}, {
		name: "metalurgy",
		label: $I("science.metalurgy.label"),
		description: $I("science.metalurgy.desc"),
		effectDesc: $I("science.metalurgy.effectDesc"),
		prices: [
			{name : "science", val: 125000},
			{name: 	"blueprint", val: 60}
		],
		unlocks: {
			upgrades: ["electrolyticSmelting", "oxidation", "miningDrill"]
		}
	}, {
		name: "combustion",
		label: $I("science.combustion.label"),
		description: $I("science.combustion.desc"),
		effectDesc: $I("science.combustion.effectDesc"),
		prices: [
			{name : "science", val: 115000},
			{name: 	"blueprint", val: 45}
		],
		unlocks: {
			tech: ["ecology"],
			upgrades: ["offsetPress", "fuelInjectors", "oilRefinery"]
		}
	},
	{
		name: "ecology",
		label: $I("science.ecology.label"),
		description: $I("science.ecology.desc"),
		effectDesc: $I("science.ecology.effectDesc"),
		prices: [
			{name : "science", val: 125000},
			{name: 	"blueprint", val: 55}
		],
		unlocks: {
			stages: [{bld:"pasture", stage:1}], 	// Solar Farm
			policies: ["conservation", "openWoodlands"],
			upgrades: ["carbonSequestration"]
		},
		upgrades:{
			buildings: ["mine", "quarry"]
		}
	},
	{
		name: "electronics",
		label: $I("science.electronics.label"),
		description: $I("science.electronics.desc"),
		effectDesc: $I("science.electronics.effectDesc"),
		prices: [
			{name : "science", val: 135000},
			{name: 	"blueprint", val: 70}
		],
		unlocks: {
			stages: [
				{bld:"library", stage:1},		// Data Center
				{bld:"amphitheatre", stage:1}	// Broadcast Tower
			],
			tech: ["nuclearFission", "rocketry", "robotics"],
			crafts: ["microchip"],
			upgrades: ["cadSystems", "refrigeration", "seti", "factoryLogistics", "factoryOptimization", "internet"]
		}
	}, {
		name: "robotics",
		label: $I("science.robotics.label"),
		description: $I("science.robotics.desc"),
		effectDesc: $I("science.robotics.effectDesc"),
		prices: [
			{name : "science", val: 140000},
			{name: 	"blueprint", val: 80}
		],
		unlocks: {
			stages: [{bld:"aqueduct", stage:1}], // Hydro Plant
			tech: ["ai"],
			upgrades: ["steelPlants", "rotaryKiln", "assistance", "factoryRobotics"],
			crafts: ["tanker"]
		}
	}, {
		name: "ai",
		label: $I("science.ai.label"),
		description: $I("science.ai.desc"),
		effectDesc: $I("science.ai.effectDesc"),
		prices: [
			{name : "science", val: 250000},
			{name: 	"blueprint", val: 150}
		],
		unlocks: {
			buildings: ["aiCore"],
			tech: ["quantumCryptography"],
			upgrades: ["neuralNetworks", "aiEngineers", "machineLearning", "aiBases", "selfDrivingHarvester"]
		}
	}, {
		name: "quantumCryptography",
		label: $I("science.quantumCryptography.label"),
		description: $I("science.quantumCryptography.desc"),
		effectDesc: $I("science.quantumCryptography.effectDesc"),
		prices: [
			{name : "science", val: 1250000},
			{name: 	"relic", val: 1024}
		],
		unlocks: {
			tech: ["blackchain"]
		}
	}, {
		name: "blackchain",
		label: $I("science.blackchain.label"),
		description: $I("science.blackchain.desc"),
		effectDesc: $I("science.blackchain.effectDesc"),
		prices: [
			{name: "science", val: 5000000},
			{name: "relic", val: 4096}
		],
		unlocks: {
			upgrades: ["invisibleBlackHand"]
		}
	}, {
		name: "nuclearFission",
		label: $I("science.nuclearFission.label"),
		description: $I("science.nuclearFission.desc"),
		effectDesc: $I("science.nuclearFission.effectDesc"),
		prices: [
			{name : "science", val: 150000},
			{name: 	"blueprint", val: 100}
		],
		unlocks: {
			buildings: ["reactor"],
			tech: ["nanotechnology", "particlePhysics"],
			upgrades: ["reactorVessel", "nuclearSmelters"]
		}
	}, {
		name: "rocketry",
		label: $I("science.rocketry.label"),
		description: $I("science.rocketry.desc"),
		effectDesc: $I("science.rocketry.effectDesc"),
		prices: [
			{name : "science", val: 175000},
			{name: 	"blueprint", val: 125}
		],
		unlocks: {
			tabs: ["space"],
			tech: ["sattelites", "oilProcessing"],
			upgrades: ["oilDistillation"]
		},
		upgrades: {
			planet: ["cath"]
		}
	}, {
        name: "oilProcessing",
        label: $I("science.oilProcessing.label"),
        description: $I("science.oilProcessing.desc"),
        effectDesc: $I("science.oilProcessing.effectDesc"),
        prices: [
            {name : "science", val: 215000},
            {name: 	"blueprint", val: 150}
        ],
        unlocks: {
            upgrades: [ "factoryProcessing", "solventBath" ],
            crafts: ["kerosene"]
        }
    }, {
        name: "sattelites",
        label: $I("science.sattelites.label"),
        description: $I("science.sattelites.desc"),
        effectDesc: $I("science.sattelites.effectDesc"),
        prices: [
            {name : "science", val: 190000},
            {name: 	"blueprint", val: 125}
        ],
        unlocks: {
            tech: ["orbitalEngineering" ],
			upgrades: ["photolithography", "orbitalGeodesy", "uplink", "thinFilm"],
			policies:["outerSpaceTreaty","militarizeSpace"]
        },
        flavor: $I("science.sattelites.flavor")
    }, {
		name: "orbitalEngineering",
		label: $I("science.orbitalEngineering.label"),
		description: $I("science.orbitalEngineering.desc"),
		effectDesc: $I("science.orbitalEngineering.effectDesc"),
		prices: [
			{name : "science", val: 250000},
			{name: 	"blueprint", val: 250}
		],
		unlocks: {
			tech: ["exogeology", "thorium"],
			upgrades: ["hubbleTelescope", "satelliteRadio", "astrophysicists", "solarSatellites", "spaceEngineers", "starlink"]
		}
	}, {
		name: "thorium",
		label: $I("science.thorium.label"),
		description: $I("science.thorium.desc"),
		effectDesc: $I("science.thorium.effectDesc"),
		prices: [
			{name : "science", val: 375000},
			{name: 	"blueprint", val: 375}
		],
		unlocks: {
			spaceMission: ["duneMission"],
			upgrades: ["thoriumReactors", "thoriumEngine", "qdot", "doubleBetaDecay"],
			crafts: ["thorium"]
		}
	}, {
		name: "exogeology",
		label: $I("science.exogeology.label"),
		description: $I("science.exogeology.desc"),
		effectDesc: $I("science.exogeology.effectDesc"),
		prices: [
			{name : "science", val: 275000},
			{name: 	"blueprint", val: 250}
		],
		unlocks: {
			tech: ["advExogeology"],
			upgrades: ["unobtainiumReflectors", "unobtainiumHuts", "unobtainiumDrill", "hydroPlantTurbines", "storageBunkers"]
		}
	}, {
		name: "advExogeology",
		label: $I("science.advExogeology.label"),
		description: $I("science.advExogeology.desc"),
		effectDesc: $I("science.advExogeology.effectDesc"),
		prices: [
			{name : "science", val: 325000},
			{name: 	"blueprint", val: 350}
		],
		unlocks: {
			upgrades: ["eludiumCracker", "eludiumReflectors", "eludiumHuts", "mWReactor", "freightfulExchange", "eludiumCentrifuge" /*, "eludiumDrill"*/],
			crafts: ["eludium"],
			stages: [{bld:"warehouse", stage:1}],
		}
	},
	{
		name: "nanotechnology",
		label: $I("science.nanotechnology.label"),
		description: $I("science.nanotechnology.desc"),
		effectDesc: $I("science.nanotechnology.effectDesc"),
		prices: [
			{name : "science", val: 200000},
			{name: 	"blueprint", val: 150}
		],
		unlocks: {
			tech: ["superconductors"],
			upgrades: ["augumentation", "nanosuits", "photovoltaic", "fluidizedReactors"]
		}
	}, {
		name: "superconductors",
		label: $I("science.superconductors.label"),
		description: $I("science.superconductors.desc"),
		effectDesc: $I("science.superconductors.effectDesc"),
		prices: [
			{name : "science", val: 225000},
			{name: 	"blueprint", val: 175}
		],
		unlocks: {
			tech: ["antimatter"],
			upgrades: ["coldFusion", "spaceManufacturing", "cryocomputing"]
		}
	}, {
		name: "antimatter",
		label: $I("science.antimatter.label"),
		description: $I("science.antimatter.desc"),
		effectDesc: $I("science.antimatter.effectDesc"),
		prices: [
			{name : "science", val: 500000},
			{name : "antimatter", val: 1},
			{name : "relic",   val: 1}
		],
		unlocks: {
			spaceMission: ["kairoMission"],
			tech: ["terraformation"],
			upgrades: ["amReactors", "amBases", "amDrive", "amFission", "doubleBetaDecay"]
		}
	}, {
		name: "terraformation",
		label: $I("science.terraformation.label"),
		description: $I("science.terraformation.desc"),
		effectDesc: $I("science.terraformation.effectDesc"),
		prices: [
			{name : "science", val: 750000},
			{name : "relic",   val: 5}
		],
		unlocks: {
			tech: ["hydroponics"]
		}
	}, {
		name: "hydroponics",
		label: $I("science.hydroponics.label"),
		description: $I("science.hydroponics.desc"),
		effectDesc: $I("science.hydroponics.effectDesc"),
		prices: [
			{name : "science", val: 1000000},
			{name : "relic",   val: 25}
		],
		unlocks: {
			tech: ["exogeophysics"]
		}
	}, {
		name: "exogeophysics",
		label: $I("science.exogeophysics.label"),
		description: $I("science.exogeophysics.desc"),
		effectDesc: $I("science.exogeophysics.effectDesc"),
		prices: [
			{name : "science", val: 25000000},
			{name : "relic",   val: 500}
		]
	},
	{
		name: "particlePhysics",
		label: $I("science.particlePhysics.label"),
		description: $I("science.particlePhysics.desc"),
		effectDesc: $I("science.particlePhysics.effectDesc"),
		prices: [
			{name : "science", val: 185000},
			{name: 	"blueprint", val: 135}
		],
		unlocks: {
			buildings: ["accelerator"],
			tech: ["chronophysics", "dimensionalPhysics"],
			upgrades: ["enrichedUranium", "railgun"]
		},
		flavor: $I("science.particlePhysics.flavor")
	}, {
		name: "dimensionalPhysics",
		label: $I("science.dimensionalPhysics.label"),
		description: $I("science.dimensionalPhysics.desc"),
		effectDesc: $I("science.dimensionalPhysics.effectDesc"),
		prices: [
			{name : "science", val: 235000}
		],
		unlocks: {
			upgrades: ["energyRifts", "lhc", "transportSuperposition", "recombinantCoherence"]
			// tech: ["artificialGravity"] -- see SPACE_EXPL feature flag
		}
	}, {
		name: "artificialGravity",
		label: $I("science.artificialGravity.label"),
		description: $I("science.artificialGravity.desc"),
		effectDesc: $I("science.artificialGravity.effectDesc"),
		prices: [
			{name : "science", val: 320000}
		],
		unlocks: {
			upgrades: ["spiceNavigation", "longRangeSpaceships"]
		},
		flavor: $I("science.artificialGravity.flavor")
	}, {
		name: "chronophysics",
		label: $I("science.chronophysics.label"),
		description: $I("science.chronophysics.desc"),
		effectDesc: $I("science.chronophysics.effectDesc"),
		prices: [
			{name : "science", val: 250000},
			{name: 	"timeCrystal", val: 5}
		],
		unlocks: {
			buildings: ["chronosphere", "stasisPod"],
			tech: ["tachyonTheory"],
			upgrades: ["stasisChambers", "fluxCondensator"]
		}
	}, {
		name: "tachyonTheory",
		label: $I("science.tachyonTheory.label"),
		description: $I("science.tachyonTheory.desc"),
		effectDesc: $I("science.tachyonTheory.effectDesc"),
		prices: [
			{name : "science", val: 750000},
			{name: 	"timeCrystal", val: 25},
			{name : "relic",   val: 1}
		],
		unlocks: {
			tech: ["voidSpace"],
			upgrades: ["tachyonAccelerators", "chronoforge", "chronoEngineers"]
		}
	}, {
		name: "cryptotheology",
		label: $I("science.cryptotheology.label"),
		description: $I("science.cryptotheology.desc"),
		effectDesc: $I("science.cryptotheology.effectDesc"),
		prices: [
			{name : "science", val: 650000},
			{name : "relic",   val: 5}
		],
		unlocks: {
			upgrades: ["relicStation"]
		},
		handler: function(game) {
			game.time.queue.unlockQueueSource("transcendenceUpgrades");
		}
	}, {
		name: "voidSpace",
		label: $I("science.voidSpace.label"),
		description: $I("science.voidSpace.desc"),
		effectDesc: $I("science.voidSpace.effectDesc"),
		prices: [
			{name : "science", val: 800000},
			{name: 	"timeCrystal", val: 30},
			{name : "void",   val: 100}
		],
		unlocks: {
			tech: ["paradoxalKnowledge"],
			upgrades: ["voidAspiration", "doubleBetaDecay"],
			voidSpace: ["cryochambers"],
			challenges: ["atheism"]
		},
		handler: function(game) {
			//This function is called at the time this tech is researched.
			//It's also called during the game-load process, but only if this tech is already researched.
			game.time.queue.unlockQueueSource("voidSpace");
		},
	}, {
		name: "paradoxalKnowledge",
		label: $I("science.paradoxalKnowledge.label"),
		description: $I("science.paradoxalKnowledge.desc"),
		effectDesc: $I("science.paradoxalKnowledge.effectDesc"),
		prices: [
			{name : "science", val: 1000000},
			{name: 	"timeCrystal", val: 40},
			{name : "void",   val: 250}
		],
		unlocks: {
			upgrades: ["distorsion"],
			chronoforge: ["ressourceRetrieval"],
			voidSpace: ["chronocontrol", "voidResonator"]
		},
		flavor: $I("science.paradoxalKnowledge.flavor")
	}],

	/**
	 * If policy is blocked, it means some conflicting policy was researched first
	 * Once policy is blocked, there is no way to unlock it other than reset
	 */
	policies: [
	{
		name: "liberty",
		label: $I("policy.liberty.label"),
		description: $I("policy.liberty.desc"),
		prices: [
			{name : "culture", val: 150}
		],
		effects: {
			"maxKittens": 0,
			"happinessKittenProductionRatio": 0.1
		},
		unlocked: false,
		blocked: false,
		blocks:["tradition"],
		unlocks:{
			policies: ["authocracy", "republic"]
		},
		calculateEffects: function(self, game){
			self.effects["maxKittens"] = game.ironWill ? 0 : 1;
		}
	}, {
		name: "tradition",
		label: $I("policy.tradition.label"),
		description:$I("policy.tradition.desc"),
		prices: [
			{name : "culture", val: 150}
		],
		effects: {
			"cultureFromManuscripts": 1,
			"manuscriptParchmentCost": -5, //visual,
			"manuscriptCultureCost": -100 //just for the players
		},
		unlocked: false,
		blocked: false,
		blocks:["liberty"],
		unlocks:{
			policies: ["authocracy", "monarchy"]
		}
	},
	//----------------	classical age --------------------
	{
		name: "monarchy",
		label: $I("policy.monarchy.label"),
		description: $I("policy.monarchy.desc"),
		prices: [
			{name : "culture", val: 1500}
		],
        effects:{
            "goldPolicyRatio" : -0.1
        },
		unlocked: false,
        upgrades:{
            buildings: ["factory"]
        },
		blocked: false,
		blocks:["authocracy", "republic", "communism"],
		unlocks:{
			policies:["liberalism", "fascism"]
		}
	}, {
		name: "authocracy",
		label: $I("policy.autocracy.label"),
		description: $I("policy.autocracy.desc"),
		prices: [
			{name : "culture", val: 1500}
		],
		effects:{
			"rankLeaderBonusConversion": 0
		},
		unlocked: false,
		blocked: false,
		blocks:["monarchy", "republic", "liberalism"],
		calculateEffects: function(self, game){
			var uncappedHousing = 0;
			for (var i = 0; i < game.bld.buildingGroups.length; i++){
				if (game.bld.buildingGroups[i].name == "population"){
					for (var k = 0; k < game.bld.buildingGroups[i].buildings.length; k++){
						var building = game.bld.getBuildingExt(game.bld.buildingGroups[i].buildings[k]);
						if (!game.resPool.isStorageLimited(game.bld.getPrices(building.meta.name))){
							uncappedHousing += 1;
							building.meta.almostLimited = self.researched && game.resPool.isStorageLimited(game.bld.getPrices(building.meta.name, 1));
						} else {
							building.meta.almostLimited = false;
						}
					}
					break;
				}
			}
			self.effects["rankLeaderBonusConversion"] = 0.004 * uncappedHousing;
		},
		unlocks:{
			policies:["communism", "fascism", "socialism"]
		}
	}, {
		name: "republic",
        label: $I("policy.republic.label"),
        description: $I("policy.republic.desc"),
		prices: [
			{name : "culture", val: 1500}
		],
		effects:{
			"boostFromLeader":0.01
		},
		unlocked: false,
		blocked: false,
		blocks:["monarchy", "authocracy", "fascism"],
		unlocks:{
			policies: ["liberalism", "communism", "socialism"]
		}
	},
	//----------------	meme --------------------
	{
		name: "socialism",
		label: $I("policy.socialism.label"),
		description: $I("policy.socialism.desc"),
		prices: [
			{name : "culture", val: 7500}
		],
		unlocked: false,
		blocked: false,
		blocks:[],
		effects: {}, //Empty on purpose; this is a meme policy!
		calculateEffects: function(self, game) {
			var effects = {};
			if (game.science.getPolicy("scientificCommunism").researched) {
				var SCIENTIFIC_COMMUNISM_RATIO = 1.25;
				for (var key in effects) {
					effects[key] *= SCIENTIFIC_COMMUNISM_RATIO;
				}
			}
			self.effects = effects;
		},
		unlocks: {
			policies: ["scientificCommunism"]
		}
	},
	{
		name: "scientificCommunism",
		label: $I("policy.scientificCommunism.label"),
		description: $I("policy.scientificCommunism.desc"),
		prices: [
			{name : "culture", val: 8500}
		],
		unlocked: false,
		evaluateLocks: function(game) {
			//Secret policy that's only available if you never had more than 1 Workshop & never had any Factories.
			return game.bld.get("workshop").val < 2 && game.bld.get("factory").val < 1 && game.science.getPolicy("socialism").researched;
		},
		blocked: false,
		blocks:[],
		upgrades: {
			policies: ["socialism"]
		},
	},
	//----------------	industrial age --------------------
	{
		name: "liberalism",
        label: $I("policy.liberalism.label"),
        description: $I("policy.liberalism.desc"),
		prices: [
			{name : "culture", val: 15000}
		],
		effects:{
			"goldCostReduction": 0.2,
			"globalRelationsBonus" : 10
		},
		unlocked: false,
		blocked: false,
		blocks:["communism", "fascism"],
		evaluateLocks: function(game){
			return (game.science.getPolicy("monarchy").researched || game.science.getPolicy("republic").researched)
			&& game.bld.getBuildingExt("factory").meta.val > 0;
		}
	}, {
		name: "communism",
        label: $I("policy.communism.label"),
        description: $I("policy.communism.desc"),
		prices: [
			{name : "culture", val: 15000}
		],
		effects:{
			"factoryCostReduction" : 0.3,
			"coalPolicyRatio": 0.25,
			"ironPolicyRatio": 0.25,
			"titaniumPolicyRatio": 0.25
		},
		unlocked: false,
		blocked: false,
		blocks:["liberalism", "fascism"],
		evaluateLocks: function(game){
			return (game.science.getPolicy("republic").researched || game.science.getPolicy("authocracy").researched)
			&& game.bld.getBuildingExt("factory").meta.val > 0;
		}
	}, {
		name: "fascism",
        label: $I("policy.fascism.label"),
        description: $I("policy.fascism.desc"),
		prices: [
			{name : "culture", val: 15000}
		],
		effects:{
			"logHouseCostReduction" : 0.5
		},
		unlocked: false,
		blocked: false,
		blocks:["liberalism", "communism"],
		evaluateLocks: function(game){
			return (game.science.getPolicy("monarchy").researched || game.science.getPolicy("authocracy").researched)
			&& game.bld.getBuildingExt("factory").meta.val > 0;
		}
	},
	//----------------	information age --------------------
	{
		name: "technocracy",
        label: $I("policy.technocracy.label"),
        description: $I("policy.technocracy.desc"),
        prices: [
			{name : "culture", val: 150000}
		],
		effects:{
			"technocracyScienceCap": 0.2,
			"antimatterPolicyRatio": 0.0625,
			"queueCapRatio": 0.2
		},
		unlocked: false,
		blocked: false,
		blocks:["theocracy", "expansionism"]
	}, {
		name: "theocracy",
        label: $I("policy.theocracy.label"),
        description: $I("policy.theocracy.desc"),
		prices: [
			{name : "culture", val: 150000}
		],
		effects:{
			"faithPolicyRatio": 0.2
		},
		unlocked: false,
		blocked: false,
		requiredLeaderJob :"priest",
		blocks:["technocracy", "expansionism"]
	}, {
		name: "expansionism",
        label: $I("policy.expansionism.label"),
        description: $I("policy.expansionism.desc"),
		prices: [
			{name : "culture", val: 150000}
		],
		effects:{
			"unobtainiumPolicyRatio": 0.15
		},
		unlocked: false,
		blocked: false,
		blocks:["technocracy", "theocracy"]
	},
	//----------------	tier 5 age --------------------
	{
		name: "transkittenism",
        label: $I("policy.transkittenism.label"),
        description: $I("policy.transkittenism.desc"),
		prices: [
			{name : "culture", val: 1500000}
		],
		effects:{
			"aiCoreProductivness" : 1,
			"aiCoreUpgradeBonus" : 0.1
		},
		unlocked: false,
		blocked: false,
		blocks:["necrocracy", "radicalXenophobia"],
		upgrades: {
			buildings:["library"],
			spaceBuilding: ["moonBase", "quantumMesh"]
		},
	},
	{
		name: "necrocracy",
		label: $I("policy.necrocracy.label"),
		description:$I("policy.necrocracy.desc"),
		prices: [
			{name : "culture", val: 1500000}
		],
		effects:{
			"blsProductionBonus" : 0.001,
			"leviathansEnergyModifier" : 0.05
		},
		unlocked: false,
		blocked: false,
		blocks:["transkittenism", "radicalXenophobia"]
	},
	{
		name: "radicalXenophobia",
        label: $I("policy.radicalXenophobia.label"),
        description: $I("policy.radicalXenophobia.desc"),
		prices: [
			{name : "culture", val: 1500000}
		],
		effects:{
			"mausoleumBonus" : 1,
			"pactsAvailable" : 5
		},
		upgrades: {
			transcendenceUpgrades:["mausoleum"],
			policies: ["feedingFrenzy"]
		},
		calculateEffects: function (self, game){
			self.effects["pactsAvailable"] = 5;
			if (game.religion.getPact("fractured").on >= 1 || !game.getFeatureFlag("MAUSOLEUM_PACTS")){
				self.effects["pactsAvailable"] = 0;
			}
			game.updateCaches();
		},
		unlocks: {
			pacts: ["pactOfCleansing", "pactOfDestruction",  "pactOfExtermination", "pactOfPurity", "pactOfChronicler", "pactOfArcane"]
		},
		unlocked: false,
		blocked: false,
		blocks:["transkittenism", "necrocracy"]
	},
    //----------------    Foreign Policy --------------------
    {
        name: "diplomacy",
        label: $I("policy.diplomacy.label"),
        description: $I("policy.diplomacy.desc"),
        prices: [
            {name : "culture", val: 1600}
        ],
        effects:{
            "tradeCatpowerDiscount" : 5
        },
        unlocked: false,
        unlocks:{
			policies: ["knowledgeSharing", "culturalExchange"]
		},
        blocked: false,
        blocks:["isolationism"]
    }, {
        name: "isolationism",
        label: $I("policy.isolationism.label"),
        description: $I("policy.isolationism.desc"),
        prices: [
            {name : "culture", val: 1600}
        ],
        effects:{
            "tradeGoldDiscount" : 1
        },
        unlocked: false,
        unlocks:{
			policies: ["bigStickPolicy", "cityOnAHill"]
		},
        blocked: false,
        blocks:["diplomacy"]
    }, {
        name: "zebraRelationsAppeasement",
        label: $I("policy.zebraRelationsAppeasement.label"),
        description: $I("policy.zebraRelationsAppeasement.desc"),
        prices: [
            {name : "culture", val: 5000}
        ],
        effects:{
            "goldPolicyRatio" : -0.05,
            "zebraRelationModifier" : 15
        },
        unlocked: false,
        blocked: false,
        blocks:["zebraRelationsBellicosity"]
    }, {
        name: "zebraRelationsBellicosity",
        label: $I("policy.zebraRelationsBellicosity.label"),
        description: $I("policy.zebraRelationsBellicosity.desc"),
        prices: [
            {name : "culture", val: 5000}
        ],
        effects:{
            "nonZebraRelationModifier" : 5,
            "zebraRelationModifier" : -10
        },
        unlocked: false,
        blocked: false,
        blocks:["zebraRelationsAppeasement"]
    }, {
        name: "knowledgeSharing",
        label: $I("policy.knowledgeSharing.label"),
        description: $I("policy.knowledgeSharing.desc"),
        prices: [
            {name : "culture", val: 4000}
        ],
        effects:{
            "sciencePolicyRatio" : 0.05,
        },
        unlocked: false,
        blocked: false,
        blocks:["culturalExchange"],
		evaluateLocks: function(game){
			return game.science.getPolicy("diplomacy").researched && game.science.get("astronomy").researched;
		},
		unlocks : {
			policies: ["persuasiveResearchers", "spriceRoutes"]
		}
    }, {
        name: "culturalExchange",
        label: $I("policy.culturalExchange.label"),
        description: $I("policy.culturalExchange.desc"),
        prices: [
            {name : "culture", val: 4000}
        ],
        effects:{
            "culturePolicyRatio" : 0.05,
        },
        unlocked: false,
        blocked: false,
        blocks:["knowledgeSharing"],
		evaluateLocks: function(game){
			return game.science.getPolicy("diplomacy").researched && game.science.get("astronomy").researched;
		},
		unlocks : {
			policies: ["spriceRoutes", "universalEtiquette"]
		}
    }, {
        name: "bigStickPolicy",
        label: $I("policy.bigStickPolicy.label"),
        description: $I("policy.bigStickPolicy.desc"),
        prices: [
            {name : "culture", val: 4000}
        ],
        effects:{
            "embassyCostReduction" : 0.15,
        },
        unlocked: false,
        blocked: false,
        blocks:["cityOnAHill"],
		evaluateLocks: function(game){
			return game.science.getPolicy("isolationism").researched && game.science.get("astronomy").researched && !game.challenges.isActive("pacifism");
		},
		unlocks : {
			policies: ["persuasiveResearchers", "cuisineExchange"]
		}
    }, {
        name: "cityOnAHill",
        label: $I("policy.cityOnAHill.label"),
        description: $I("policy.cityOnAHill.desc"),
        prices: [
            {name : "culture", val: 4000}
        ],
        effects:{
            "onAHillCultureCap" : 0.05
        },
        unlocked: false,
        blocked: false,
        blocks:["bigStickPolicy"],
		evaluateLocks: function(game){
			return game.science.getPolicy("isolationism").researched && game.science.get("astronomy").researched;
		},
		unlocks : {
			policies: ["universalEtiquette", "cuisineExchange"]
		}
    }, {
        name: "persuasiveResearchers",
        label: $I("policy.persuasiveResearchers.label"),
        description: $I("policy.persuasiveResearchers.desc"),
        prices: [
            {name : "culture", val: 5555}
        ],
        effects:{
            "tradeVolumeBlueprintsChance" : 0.5
        },
        unlocked: false,
        blocked: false,
        blocks:["spriceRoutes", "cuisineExchange"],
		evaluateLocks: function(game){
			return game.prestige.getPerk("ambassadors").researched && 
			(game.science.getPolicy("knowledgeSharing").researched || game.science.getPolicy("bigStickPolicy").researched);
		}
    },  {
        name: "spriceRoutes",
        label: $I("policy.spriceRoutes.label"),
        description: $I("policy.spriceRoutes.desc"),
        prices: [
            {name : "culture", val: 5555}
        ],
        effects:{
            "tradeVolumeSpiceChance" : 0.5
        },
        unlocked: false,
        blocked: false,
		blocks:["persuasiveResearchers", "universalEtiquette"],
		evaluateLocks: function(game){
			return game.prestige.getPerk("ambassadors").researched && 
			(game.science.getPolicy("knowledgeSharing").researched || game.science.getPolicy("culturalExchange").researched);
		}
    },  {
        name: "universalEtiquette",
        label: $I("policy.universalEtiquette.label"),
        description: $I("policy.universalEtiquette.desc"),
        prices: [
            {name : "culture", val: 5555}
        ],
        effects:{
			"cultureFromManuscripts" : 0.1,
			"ambassadorCultureFromManuscripts": 0.0003
        },
        unlocked: false,
        blocked: false,
        blocks:["cuisineExchange", "spriceRoutes"],
		upgrades:{
			jobs: ["ambassador"]
		},
		evaluateLocks: function(game){
			return game.prestige.getPerk("ambassadors").researched && 
			(game.science.getPolicy("culturalExchange").researched || game.science.getPolicy("cityOnAHill").researched);
		}
    },  {
        name: "cuisineExchange",
        label: $I("policy.cuisineExchange.label"),
        description: $I("policy.cuisineExchange.desc"),
        prices: [
            {name : "culture", val: 5555}
        ],
        effects:{
			"ambassadorCultureDiscount" : -0.25,
            "ambassadorSpiceDiscount" : -0.5
        },
        unlocked: false,
        blocked: false,
        blocks:["universalEtiquette", "persuasiveResearchers"],
		upgrades:{
			jobs: ["ambassador"]
		},
		evaluateLocks: function(game){
			return game.prestige.getPerk("ambassadors").researched && 
			(game.science.getPolicy("bigStickPolicy").researched || game.science.getPolicy("cityOnAHill").researched);
		}
    }, {
        name: "outerSpaceTreaty",
        label: $I("policy.outerSpaceTreaty.label"),
        description: $I("policy.outerSpaceTreaty.desc"),
        prices: [
            {name : "culture", val: 10000}
        ],
        effects:{
            "globalRelationsBonus" : 10
        },
        unlocked: false,
        blocked: false,
        blocks:["militarizeSpace"],
		evaluateLocks: function(game){
			return game.space.getBuilding("sattelite").val > 0;
		}
    }, {
        name: "militarizeSpace",
        label: $I("policy.militarizeSpace.label"),
        description: $I("policy.militarizeSpace.desc"),
        prices: [
			{name : "culture", val: 10000}
        ],
        effects:{
            "satelliteSynergyBonus" : 0.1
        },
        unlocked: false,
		upgrades: {
			spaceBuilding: ["sattelite"],
			buildings: ["observatory"]
		},
        blocked: false,
        blocks:["outerSpaceTreaty"],
		evaluateLocks: function(game){
			return game.space.getBuilding("sattelite").val > 0 && !game.challenges.isActive("pacifism");
		}
    }, {
		name: "lizardRelationsEcologists",
        label: $I("policy.lizardRelationsEcologists.label"),
        description: $I("policy.lizardRelationsEcologists.desc"),
        prices: [
            {name : "culture", val: 2100}
        ],
        effects:{
            "cathPollutionRatio" : -0.05,
			"solarFarmRatio" : 0,
			"hydroPlantRatio": 0
        },
        unlocked: false,
        blocked: false,
		isRelation: true,
        blocks:["lizardRelationsPriests", "lizardRelationsDiplomats"],
		upgrades: {
			buildings: ["magneto"]
		},
		/*calculateEffects: function(self,game){
			var cathPollution = Math.floor(game.bld.cathPollution);
			if (cathPollution < 0.5e9) {
				var boostRatio = Math.round(((0.5e9 - cathPollution) * 2 / 0.5e10) * 1e2) / 1e2;
				self.effects["solarFarmRatio"] = boostRatio;
				self.effects["hydroPlantRatio"] = boostRatio;
			} else {
				self.effects["solarFarmRatio"] = 0;
				self.effects["hydroPlantRatio"] = 0;
			}
			game.upgrade({buildings: ["pasture", "aqueduct"]});
			
		},*/
		evaluateLocks: function(game){
			return game.science.checkRelation("lizards", 20);
		}
	}, {
		name: "lizardRelationsPriests",
        label: $I("policy.lizardRelationsPriests.label"),
        description: $I("policy.lizardRelationsPriests.desc"),
        prices: [
            {name : "culture", val: 2100}
        ],
        effects:{
			"cultureFromManuscripts": -0.25,
			"faithFromManuscripts": 1
        },
        unlocked: false,
        blocked: false,
		isRelation: true,
        blocks:["lizardRelationsEcologists", "lizardRelationsDiplomats"],
		calculateEffects: function(self,game) {
			game.science.unlockRelations(); //Hack: Check relations by being upgraded by diplomacy and on load
		},
		evaluateLocks: function(game){
			return game.science.checkRelation("lizards", 20);
		}
	}, {
		name: "lizardRelationsDiplomats",
        label: $I("policy.lizardRelationsDiplomats.label"),
        description: $I("policy.lizardRelationsDiplomats.desc"),
        prices: [
            {name : "culture", val: 2100}
        ],
		effects:{
			"neutralRaceEmbassyStanding": 0.001
		},
        unlocked: false,
        blocked: false,
		isRelation: true,
        blocks:["lizardRelationsEcologists", "lizardRelationsPriests"],
		evaluateLocks: function(game){
			return game.science.checkRelation("lizards", 20);
		}
	}, {
		name: "sharkRelationsScribes",
		label: $I("policy.sharkRelationsScribes.label"),
		description: $I("policy.sharkRelationsScribes.desc"),
		prices: [
			{name : "culture", val: 2200}
		],
		//effects: see DiplomacyManager#updateSharkScribes
		unlocked: false,
		blocked: false,
		isRelation: true,
		blocks: [ "sharkRelationsMerchants", "sharkRelationsBotanists" ],
		evaluateLocks: function(game){
			return game.science.checkRelation("sharks", 20);
		}
	}, {
		name: "sharkRelationsMerchants",
		label: $I("policy.sharkRelationsMerchants.label"),
		description: $I("policy.sharkRelationsMerchants.desc"),
		prices: [
			{name : "culture", val: 2200}
		],
		//effects: {}, //See DiplomacyManager#calculateTradeBonusFromPolicies
		lastCalculatedBonus: -1,
		unlocked: false,
		blocked: false,
		isRelation: true,
		blocks: ["sharkRelationsScribes", "sharkRelationsBotanists"],
		calculateEffects: function(self, game) {
			//The operation of recalculating the bonus isn't that heavy, so force-recalculate whenever we update the description.
			game.diplomacy.calculateTradeBonusFromPolicies("sharks" /*this argument doesn't actually matter*/, game);
			self.description = $I("policy.sharkRelationsMerchants.desc") + "<br>" +
				$I("policy.sharkRelationsMerchants.currentBonus", ["+" + game.toDisplayPercentage(self.lastCalculatedBonus, 0, false) + "%"]);
		},
		evaluateLocks: function(game) {
			return game.science.checkRelation("sharks", 20);
		}
	}, {
		name: "sharkRelationsBotanists",
        label: $I("policy.sharkRelationsBotanists.label"),
        description: $I("policy.sharkRelationsBotanists.desc"),
        prices: [
            {name : "culture", val: 2200}
        ],
        effects:{
            "refinePolicyRatio" : 0.25,
			"biolabEnergyRatio" : -0.75,
			"breweryPolicyManpowerRatio" : 0.01,
			"woodRatio" : 0,
			"biolabBiofuelScienceMaxRatio": 0.02
        },
        unlocked: false,
        blocked: false,
		isRelation: true,
        blocks:["sharkRelationsScribes", "sharkRelationsMerchants"],
		calculateEffects: function(self, game) {
			if (game.ironWill) {
				self.effects["refinePolicyRatio"] = 0;
				self.effects["woodRatio"] = 0.25;
			} else {
				self.effects["refinePolicyRatio"] = 0.25;
				self.effects["woodRatio"] = 0;
			}
		},
		upgrades: {
			buildings: ["biolab", "brewery"],
			
		},
		evaluateLocks: function(game){
			return game.science.checkRelation("sharks", 20);
		}
	}, {
		name: "griffinRelationsMetallurgists",
        label: $I("policy.griffinRelationsMetallurgists.label"),
        description: $I("policy.griffinRelationsMetallurgists.desc"),
        prices: [
            {name : "culture", val: 16000}
        ],
        effects:{
            "calcinerSteelRatioBonus": 0.15,
        },
        unlocked: false,
        blocked: false,
		isRelation: true,
        blocks:["griffinRelationsMachinists", "griffinRelationsScouts"],
		evaluateLocks: function(game){
			return game.science.checkRelation("griffins", 20);
		}
	}, {
		name: "griffinRelationsScouts",
        label: $I("policy.griffinRelationsScouts.label"),
        description: $I("policy.griffinRelationsScouts.desc"),
        prices: [
            {name : "culture", val: 16000}
        ],
        effects:{
            "hunterRatio" : 0.5
        },
        unlocked: false,
        blocked: false,
		isRelation: true,
        blocks:["griffinRelationsMachinists", "griffinRelationsMetallurgists"],
		evaluateLocks: function(game){
			return game.science.checkRelation("griffins", 20);
		}
	}, {
		name: "griffinRelationsMachinists",
        label: $I("policy.griffinRelationsMachinists.label"),
        description: $I("policy.griffinRelationsMachinists.desc"),
        prices: [
            {name : "culture", val: 16000}
        ],
        effects:{
            "magnetoBoostBonusPolicy" : 0.005
        },
        unlocked: false,
        blocked: false,
		isRelation: true,
        blocks:["griffinRelationsMetallurgists", "griffinRelationsScouts"],
		upgrades: {
			buildings: ["steamworks"]
		},
		evaluateLocks: function(game){
			return game.science.checkRelation("griffins", 20);
		}
	}, {
		name: "nagaRelationsMasons",
        label: $I("policy.nagaRelationsMasons.label"),
        description: $I("policy.nagaRelationsMasons.desc"),
        prices: [
            {name : "culture", val: 8000}
        ],
        effects:{
            "quarrySlabCraftBonus" : 0.025
        },
        unlocked: false,
        blocked: false,
		isRelation: true,
		upgrades: {
			buildings: ["quarry"]
		},
        blocks:["nagaRelationsCultists", "nagaRelationsArchitects"],
		evaluateLocks: function(game){
			return game.science.checkRelation("nagas", 20);
		}
	}, {
		name: "nagaRelationsCultists",
        label: $I("policy.nagaRelationsCultists.label"),
        description: $I("policy.nagaRelationsCultists.desc"),
        prices: [
            {name : "culture", val: 8000}
        ],
        effects:{
            "zigguratTempleEffectPolicy" : 0.1
        },
        unlocked: false,
        blocked: false,
		isRelation: true,
		upgrades: {
			buildings: ["ziggurat"]
		},
        blocks:["nagaRelationsMasons", "nagaRelationsArchitects"],
		evaluateLocks: function(game){
			return game.science.checkRelation("nagas", 20);
		}
	}, {
		name: "nagaRelationsArchitects",
        label: $I("policy.nagaRelationsArchitects.label"),
        description: $I("policy.nagaRelationsArchitects.desc"),
        prices: [
            {name : "culture", val: 8000}
        ],
        effects:{
			"nagaBlueprintTradeChance": 0,
            "blueprintCraftRatio" : 0
        },
        unlocked: false,
        blocked: false,
		isRelation: true,
        blocks:["nagaRelationsMasons", "nagaRelationsCultists"],
		calculateEffects: function(self, game) {
			var nagaEmbassies = game.diplomacy.get("nagas").embassyLevel;
			self.effects["nagaBlueprintTradeChance"] = Math.min(nagaEmbassies * 0.0025, 0.1);
			if (nagaEmbassies > 40) {
				self.effects["blueprintCraftRatio"] = (nagaEmbassies - 40) * 0.02;
			} else {
				self.effects["blueprintCraftRatio"] = 0;
			}
		},
		evaluateLocks: function(game){
			return game.science.checkRelation("nagas", 20);
		}
	}, {
		name: "spiderRelationsGeologists",
        label: $I("policy.spiderRelationsGeologists.label"),
        description: $I("policy.spiderRelationsGeologists.desc"),
        prices: [
            {name : "culture", val: 20000}
        ],
        effects:{
			"mineralsPolicyRatio" : 0,
			"coalPolicyRatio" : 0,
			"goldPolicyRatio" : 0
        },
        unlocked: false,
        blocked: false,
		isRelation: true,
        blocks:["spiderRelationsChemists", "spiderRelationsPaleontologists"],
		evaluateLocks: function(game){
			return game.science.checkRelation("spiders", 10);
		},
		calculateEffects: function(self, game) {
			var spiderEmbassies = game.diplomacy.get("spiders").embassyLevel;
			var bonus = Math.min(0.002 * spiderEmbassies, 0.15);
			for (var effect in self.effects) {
				self.effects[effect] = bonus;
			}
		},
	}, {
		name: "spiderRelationsChemists",
        label: $I("policy.spiderRelationsChemists.label"),
        description: $I("policy.spiderRelationsChemists.desc"),
        prices: [
            {name : "culture", val: 20000}
        ],
		//Spiders now trade Kerosene
        unlocked: false,
        blocked: false,
		isRelation: true,
        blocks:["spiderRelationsGeologists", "spiderRelationsPaleontologists"],
		evaluateLocks: function(game){
			return game.science.checkRelation("spiders", 10);
		},
		calculateEffects: function(self, game){
			var spiders = game.diplomacy.get("spiders");
			var spiderRelations = self.researched;
			var sells = [];
			for (var i = 0; i < spiders.sells.length; i++) {
				var sell = spiders.sells[i]["name"];
				sells.push(sell);
				if (sell == "kerosene"){
					spiders.sells.splice(i); //Remove kerosene on load
				}
			}
			if (spiderRelations) {
				spiders.sells.push({name: "kerosene", value: 5, chance: 0.1, width: 0.1, minLevel: 10});
			}
		}
	}, {
		name: "spiderRelationsPaleontologists",
        label: $I("policy.spiderRelationsPaleontologists.label"),
        description: $I("policy.spiderRelationsPaleontologists.desc"),
        prices: [
            {name : "culture", val: 20000}
        ],
        effects:{
			"mintIvoryRatio" : 0.15,
			"oilPolicyRatio" : 0.1
        },
        unlocked: false,
        blocked: false,
		isRelation: true,
        blocks:["spiderRelationsChemists", "spiderRelationsGeologists"],
		evaluateLocks: function(game){
			return game.science.checkRelation("spiders", 10);
		}
	}, {
		name: "dragonRelationsPhysicists",
        label: $I("policy.dragonRelationsPhysicists.label"),
        description: $I("policy.dragonRelationsPhysicists.desc"),
        prices: [
            {name : "culture", val: 30000}
        ],
		effects:{
            "reactorEnergyRatio" : 0.25,
			"harborLimitRatioPolicy": 0.05
        },
        unlocked: false,
        blocked: false,
		isRelation: true,
        blocks:["dragonRelationsAstrologers", "dragonRelationsDynamicists"],
		upgrades: {
			buildings: ["harbor"]
		},
		evaluateLocks: function(game){
			return game.science.checkRelation("dragons", 10);
		}
	}, {
		name: "dragonRelationsAstrologers",
        label: $I("policy.dragonRelationsAstrologers.label"),
        description: $I("policy.dragonRelationsAstrologers.desc"),
        prices: [
            {name : "culture", val: 30000}
        ],
		effects:{
			"starEventChance": 0.004,
			"starchartPolicyRatio": 0.03
        },
        unlocked: false,
        blocked: false,
		isRelation: true,
        blocks:["dragonRelationsPhysicists", "dragonRelationsDynamicists"],
		calculateEffects: function(self, game) {
			var cycle = game.calendar.cycleYear + 1;
			self.effects["starEventChance"] = cycle * 0.004;
			self.effects["starchartPolicyRatio"] = cycle * 0.03;
		},
		evaluateLocks: function(game){
			return game.science.checkRelation("dragons", 10);
		}
	}, {
		name: "dragonRelationsDynamicists",
        label: $I("policy.dragonRelationsDynamicists.label"),
        description: $I("policy.dragonRelationsDynamicists.desc"),
        prices: [
            {name : "culture", val: 30000}
        ],
		effects:{
			"tradeCatpowerDiscount": 5,
			"huntCatpowerDiscount": 10,
			"catpowerReductionRatio": 0.5,
        },
        unlocked: false,
        blocked: false,
		isRelation: true,
        blocks:["dragonRelationsPhysicists", "dragonRelationsAstrologers"],
		calculateEffects: function(self, game) {
			
		},
		evaluateLocks: function(game){
			return game.science.checkRelation("dragons", 10);
		}
	},
    //----------------   Philosophy   --------------------
    {
        name: "stoicism",
        label: $I("policy.stoicism.label"),
        description: $I("policy.stoicism.desc"),
        prices: [
            {name : "culture", val: 2500}
        ],
        effects:{
            "luxuryDemandRatio" : -0.5,
			"breweryConsumptionRatio": -0.25
        },
        unlocked: false,
        blocked: false,
        blocks:["epicurianism"],
        unlocks:{
            policies: ["rationality", "mysticism", "rationing", "frugality"]
        },
		upgrades: {
			buildings: ["brewery"]
		},
    }, {
        name: "epicurianism",
        label: $I("policy.epicurianism.label"),
        description: $I("policy.epicurianism.desc"),
        prices: [
            {name : "culture", val: 2500}
        ],
        effects:{
            "luxuryHappinessBonus" : 1
        },
        unlocked: false,
        blocked: false,
        blocks:["stoicism"],
        unlocks:{
            policies: ["rationality", "mysticism", "carnivale", "extravagance"]
        }
	}, {
        name: "carnivale",
        label: $I("policy.carnivale.label"),
        description: $I("policy.carnivale.desc"),
        prices: [
            {name : "culture", val: 3500}
        ],
        effects:{
			"festivalArrivalRatio" : 0.3,
			"festivalLuxuryConsumptionRatio": 0.3
        },
        unlocked: false,
        blocked: false,
        blocks:["extravagance"]
	}, {
        name: "extravagance",
        label: $I("policy.extravagance.label"),
        description: $I("policy.extravagance.desc"),
        prices: [
            {name : "culture", val: 3500}
        ],
        effects:{
			"luxuryDemandRatio" : 2,
			"consumableLuxuryHappiness": 5
        },
        unlocked: false,
        blocked: false,
        blocks:["carnivale"]
	}, {
        name: "rationing",
        label: $I("policy.rationing.label"),
        description: $I("policy.rationing.desc"),
        prices: [
            {name : "culture", val: 3500}
        ],
        effects:{
			"hapinnessConsumptionRatio" : -0.1,
			"hunterRatio": 0.1
        },
        unlocked: false,
        blocked: false,
        blocks:["frugality"]
	}, {
        name: "frugality",
        label: $I("policy.frugality.label"),
        description: $I("policy.frugality.desc"),
        prices: [
            {name : "culture", val: 3500}
        ],
        effects:{
			"mintRatio" : 0.1
        },
        unlocked: false,
        blocked: false,
        blocks:["rationing"],
		upgrades: {
			buildings: ["mint"]
		},
	}, {
        name: "rationality",
        label: $I("policy.rationality.label"),
        description: $I("policy.rationality.desc"),
        prices: [
            {name : "culture", val: 3000}
        ],
        effects:{
			"sciencePolicyRatio" : 0.05,
			"ironPolicyRatio": 0.05
        },
        unlocked: false,
        blocked: false,
        blocks:["mysticism"]
    }, {
        name: "mysticism",
        label: $I("policy.mysticism.label"),
        description: $I("policy.mysticism.desc"),
        prices: [
            {name : "culture", val: 3000}
        ],
        effects:{
			"culturePolicyRatio" : 0.05,
			"faithPolicyRatio" : 0.05
        },
        unlocked: false,
        blocked: false,
        blocks:["rationality"]
    },
    //----------------   Environmental Policy   --------------------
    {
        name: "stripMining",
        label: $I("policy.stripMining.label"),
        description: $I("policy.stripMining.desc"),
        prices: [
            {name : "science", val: 2000}
        ],
        effects:{
            "environmentUnhappiness" : -2,
			"mineralsPolicyRatio" : 0.3,
			"cathPollutionRatio" : 0.05
        },
        unlocked: false,
        unlocks:{
			policies : ["sustainability", "fullIndustrialization"]
		},
        blocked: false,
        blocks:["clearCutting", "environmentalism"]
    }, {
        name: "clearCutting",
        label: $I("policy.clearCutting.label"),
        description: $I("policy.clearCutting.desc"),
        prices: [
            {name : "science", val: 2000}
        ],
        effects:{
            "environmentUnhappiness" : -2,
			"woodPolicyRatio" : 0.3,
			"cathPollutionRatio" : 0.05
        },
        unlocked: false,
        unlocks:{
			policies : ["sustainability", "fullIndustrialization"]
		},
        blocked: false,
        blocks:["stripMining", "environmentalism"]
    }, {
        name: "environmentalism",
        label: $I("policy.environmentalism.label"),
        description: $I("policy.environmentalism.desc"),
        prices: [
            {name : "culture", val: 2000}
        ],
        effects:{
            "environmentHappinessBonus" : 3,
			"cathPollutionRatio" : -0.05
        },
        unlocked: false,
        unlocks:{
			policies : ["conservation", "openWoodlands"]
		},
        blocked: false,
        blocks:["stripMining", "clearCutting"]
    }, {
        name: "sustainability",
        label: $I("policy.sustainability.label"),
        description: $I("policy.sustainability.desc"),
        prices: [
            {name : "culture", val: 10000}
        ],
        effects:{
            "environmentHappinessBonus" : 5,
			"cathPollutionRatio" : -0.05
        },
        unlocked: false,
        blocked: false,
		blocks:["fullIndustrialization"],
		evaluateLocks: function(game){
			return (game.science.getPolicy("stripMining").researched || game.science.getPolicy("clearCutting").researched)
			&& game.science.get("industrialization").researched;
		}
    }, {
        name: "fullIndustrialization",
        label: $I("policy.fullIndustrialization.label"),
        description: $I("policy.fullIndustrialization.desc"),
        prices: [
            {name : "culture", val: 10000}
        ],
		upgrades: {
			buildings: ["factory"]
		},
        effects:{
            "environmentFactoryCraftBonus" : 0.05,
			"cathPollutionRatio" : 0.05
        },
        unlocked: false,
        blocked: false,
        blocks:["sustainability"],
		evaluateLocks: function(game){
			return (game.science.getPolicy("stripMining").researched || game.science.getPolicy("clearCutting").researched)
			&& game.science.get("industrialization").researched;
		}
    }, {
        name: "conservation",
        label: $I("policy.conservation.label"),
        description: $I("policy.conservation.desc"),
        prices: [
            {name : "culture", val: 10000}
        ],
        effects:{
            "environmentHappinessBonus" : 5,
			"cathPollutionRatio" : -0.05
        },
        unlocked: false,
        blocked: false,
        blocks:["openWoodlands"],
		evaluateLocks: function(game){
			return game.science.getPolicy("environmentalism").researched && game.science.get("ecology").researched;
		}
    }, {
        name: "openWoodlands",
        label: $I("policy.openWoodlands.label"),
        description: $I("policy.openWoodlands.desc"),
        prices: [
            {name : "culture", val: 10000}
        ],
        effects:{
            "mineralsPolicyRatio" : 0.125,
            "woodPolicyRatio" : 0.125,
			"cathPollutionRatio" : 0.05
        },
        unlocked: false,
        blocked: false,
        blocks:["conservation"],
		evaluateLocks: function(game){
			return game.science.getPolicy("environmentalism").researched && game.science.get("ecology").researched;
		}
    },
    /*{
		//Possible future content: policies specific to the unicorn tears challenge
		//I'd like to have some method of automatic/afk/offline income for tears
    },*/
    {
        name: "cryochamberExtraction",
        label: $I("policy.cryochamberExtraction.label"),
        description: $I("policy.cryochamberExtraction.desc"),
        prices: [
            {name : "manpower", val: 10000}
        ],
        unlocked: false,
        blocked: false,
        blocks:["terraformingInsight"],
		onResearch: function(game){
			//single use policy
			game.time.getVSU("usedCryochambers").val += 1;
			game.time.getVSU("usedCryochambers").on += 1;
		}
    }, {
        name: "terraformingInsight",
		label: $I("policy.terraformingInsight.label"),
        description: $I("policy.terraformingInsight.desc"),
        prices: [
            {name : "manpower", val: 10000}
        ],
        effects:{
            "terraformingMaxKittensRatio": 0.1
        },
        unlocked: false,
        blocked: false,
        blocks:["cryochamberExtraction"]
    }, /*{
        name: "spaceBasedTerraforming",
        label: $I("policy.spaceBasedTerraforming.label"),
        description: $I("policy.spaceBasedTerraforming.desc"),
        prices: [
            {name : "culture", val: 45000}
        ],
        effects:{
            "mysticismBonus" : 0.05
        },
        unlocked: false,
        blocked: false,
        blocks:["clearSkies"]
    }, {
        name: "clearSkies",
        label: $I("policy.clearSkies.label"),
        description: $I("policy.clearSkies.desc"),
        prices: [
            {name : "culture", val: 45000}
        ],
        effects:{
            "mysticismBonus" : 0.05
        },
        unlocked: false,
        blocked: false,
        blocks:["spaceBasedTerraforming"]
        }*/
	//---------------- Pact-related Policies --------------------
	{
		name: "siphoning",
		label: $I("policy.siphoning.label"),
		description: $I("policy.siphoning.desc"),
		prices: [
			{name: "necrocorn", val: 1}
		],
		effects: {
			"smallDebtPunishmentExemption": 5,
			"repayDebtOnNecrocornGeneration": 1
		},
		calculateEffects: function(self, game) {
			if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
				self.unlocked = false;
				return;
			}
		},
		evaluateLocks: function(game) {
			return game.getFeatureFlag("MAUSOLEUM_PACTS") && game.religion.getTU("mausoleum").val && game.religion.getZU("marker").val;
		},
		unlocked: false,
		blocked: false,
		blocks: ["feedingFrenzy", "upfrontPayment"]
	},
	{
		name: "feedingFrenzy",
		label: $I("policy.feedingFrenzy.label"),
		description: $I("policy.feedingFrenzy.desc"),
		prices: [
			{name: "necrocorn", val: 1}
		],
		effects: {
			"feedEldersEfficiencyRatio": 0, //Feeding Levis gives more energy per unit necrocorn spent
			"necrocornCorruptionInterference": -0.1 //Reduce necrocorn income
		},
		calculateEffects: function(self, game) { //The intent is to call this whenever we gain or lose a Pact.
			if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
				self.unlocked = false;
				return;
			}
			//  0 unspent Pacts -->   0% bonus
			// 10 unspent Pacts -->  31% bonus
			// 25 unspent Pacts -->  62% bonus
			// 50 unspent Pacts --> 100% bonus
			//100 unspent Pacts --> 156% bonus
			self.effects["feedEldersEfficiencyRatio"] = game.getUnlimitedDR(game.getEffect("pactsAvailable"), 50 );
		},
		evaluateLocks: function(game) {
			return game.getFeatureFlag("MAUSOLEUM_PACTS") && game.religion.getTU("mausoleum").val && game.religion.getZU("marker").val;
		},
		unlocked: false,
		blocked: false,
		blocks:["siphoning", "upfrontPayment"]
	},
	{
		name: "upfrontPayment",
		label: $I("policy.upfrontPayment.label"),
		description: $I("policy.upfrontPayment.desc"),
		prices: [
			{name: "necrocorn", val: 1}
		],
		effects: {
			"pactNecrocornConsumption": 5e-5, //This should be a 10% reduction to Pact upkeep
			"pactNecrocornUpfrontCost": 2
			//(See village.js for how we make debt more punishing.)
		},
		calculateEffects: function(self, game) {
			if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
				self.unlocked = false;
				return;
			}
			this.description = $I("policy.upfrontPayment.desc");
			//Add a warning to the description
			if (!self.researched) {
				if (game.religion.getPact("fractured").on) {
					this.description += "<br><span class=\"genericWarning\">" + $I("policy.upfrontPayment.fractured") + "</span>";
				}
				else if (game.religion.pactsManager.necrocornDeficit) {
					this.description += "<br><span class=\"genericWarning\">" + $I("policy.upfrontPayment.warning") + "</span>";
				}
			}

			if (!self.upgrades) { //This will happen only once.
				//Set upgrades table to include ALL Pacts in the game.
				//This way, it'll automatically include new Pacts added by any future updates!
				self.upgrades = { pacts: game.religion.pactsManager.pacts.map(
					function(pactMeta) {return pactMeta.name;}
				)};
			}
		},
		evaluateLocks: function(game) {
			return game.getFeatureFlag("MAUSOLEUM_PACTS") && game.religion.getTU("mausoleum").val && game.religion.getZU("marker").val;
		},
		onResearch: function(game) {
			//Upon purchasing this policy, the player must immediately pay the upfront cost for all active Pacts.
			var requiredPayment = this.effects["pactNecrocornUpfrontCost"] * game.religion.pactsManager.countActivePacts();
			if (requiredPayment > 0) {
				game.resPool.addResEvent("necrocorn", -requiredPayment);
				game.msg($I("policy.upfrontPayment.payment.complete", [requiredPayment]));
			}
		},
		upgrades: null, //To be initialized later
		unlocked: false,
		blocked: false,
		blocks:["siphoning", "feedingFrenzy"]
	}
],

	metaCache: null,
	effectsBase: {
        "environmentHappinessBonusModifier" : 1,
        "environmentUnhappinessModifier" : 1
	},
	constructor: function(game){

		// note: possible to unlock artificialGravity (and the continuation of
		//	   the space exploration tech tree) iff SPACE_EXPL feature flag
		//
		if (game.getFeatureFlag("SPACE_EXPL")) {
			for (var i = this.techs.length - 1; i >= 0; i--) {
				if (this.techs[i].name == 'dimensionalPhysics') {
					if (!this.techs[i].unlocks.tech) {
						this.techs[i].unlocks.tech = ['artificialGravity'];
					}
					break;
				}
			}
		}

		this.game = game;
		this.metaCache = {};
        this.registerMeta("research", this.techs, {
            getEffect: function(meta, name){
                var effect = 0;
                if (meta.effect){
                    effect = meta.effects[name] || 0;
                }
				return effect;
			}
		});
		this.registerMeta("research", this.policies, {
			getEffect: function(meta, name){
				var effect = 0;
				if (meta.effect){
					effect = meta.effects[name] || 0;
				}
				return effect;
			}
		});
		this.setEffectsCachedExisting();
	},

	get: function(techName){
		var tech = this.metaCache[techName];
		if (tech){
			return tech;
		}

		for (var i = this.techs.length - 1; i >= 0; i--) {
			if (this.techs[i].name == techName){
				this.metaCache[techName] = this.techs[i];
				return this.techs[i];
			}
		}
		console.error("Failed to get tech for tech name '" + techName + "'");
		return null;
	},

	getPolicy: function(name){
		return this.getMeta(name, this.policies);
	},

	checkRelation: function(race, embassyNeeded){
		var race = this.game.diplomacy.get(race);
		return (race.embassyLevel >= embassyNeeded);
	},

	unlockRelations: function(){ //Called on load and every time we buy an embassy to unlock Relations.
		if (this.game.prestige.getPerk("diplomacy").researched){
			for (var i = this.policies.length - 1; i >= 0; i--) {
				if (this.policies[i].isRelation && !this.policies[i].unlocked){
					this.game.unlock({policies: [this.policies[i].name]});
				}
			}
		}
	},

	getPrices: function(tech) {

		var prices = tech.prices;

		var prices_result = $.extend(true, [], prices); // Create a new array to keep original values
		prices_result = this.game.village.getEffectLeader("scientist", prices_result);

		// this is to force Gold Ore pathway in BSK+IW and avoid soft locks
		if (this.game.ironWill && this.game.challenges.isActive('blackSky')) {
			if (tech.name == 'construction') {
				prices_result = prices_result.concat([{name: "gold", val: 5}]);
			}
		}

		if (this.game.challenges.isActive("unicornTears")) {
			var priceScaling = this.game.getEffect("scienceTearsPricesChallenge");
			if (priceScaling > 0) {
				//If the tech costs manuscripts, add unicorns to the price.
				//If the tech costs compendia, add unicorn tears to the price.
				//If the tech costs blueprints, add alicorns to the price.
				for (var i = 0; i < prices.length; i += 1) {
					switch (prices[i].name) {
					case "manuscript":
						prices_result = prices_result.concat([{name: "unicorns", val: prices[i].val * priceScaling}]);
						break;
					case "compedium":
						prices_result = prices_result.concat([{name: "tears", val: prices[i].val * priceScaling}]);
						break;
					case "blueprint":
						//Alicorn requirement is independent of the cost of the tech
						//Minimum of 1, maximum of 10 with LDR.
						prices_result = prices_result.concat([{name: "alicorn", val: Math.max(1, this.game.getLimitedDR(priceScaling, 10))}]);
						break;
					}
				}
			}
		}

		return prices_result;
	},
    /*getEffect: function(effectName){
        var effect = 0;
        for (var i = 0; i < this.meta.length; i++){
            var effectMeta = this.getMetaEffect(effectName, this.meta[i]);
            effect += effectMeta;
        }
        return effect;
    },*/
	resetState: function(){
		for (var i = 0; i < this.techs.length; i++){
			var tech = this.techs[i];
			tech.unlocked = tech.name == "calendar";
			tech.researched = false;
		}
		for (var i = 0; i < this.policies.length; i++){
			var policy = this.policies[i];
			policy.unlocked = false;
			policy.blocked = false;
			policy.researched = false;
		}
		this.hideResearched = false;
		this.policyToggleBlocked = false;
		this.policyToggleResearched = false;
	},

	save: function(saveData){
		saveData.science = {
			hideResearched: this.hideResearched,
			policyToggleResearched: this.policyToggleResearched,
			policyToggleBlocked: this.policyToggleBlocked,
			techs: this.filterMetadata(this.techs, ["name", "unlocked", "researched"]),
			policies: this.filterMetadata(this.policies, ["name", "unlocked", "blocked", "researched"]),
		};
	},

	load: function(saveData){
		if (saveData.science){
			this.hideResearched = saveData.science.hideResearched;
			this.policyToggleResearched = saveData.science.policyToggleResearched;
			this.policyToggleBlocked = saveData.science.policyToggleBlocked;
			this.loadMetadata(this.techs, saveData.science.techs, "technologies");
			this.loadMetadata(this.policies, saveData.science.policies, "policies");
		}
	},

	/**
	 * If the game has been updated since the player last played, the devs may have added new features that
	 * are unlocked by techs the player already has.  If that's the case, we need to re-unlock things so
	 * that the player can use the new features as intended.
	 */
	afterLoad: function() {
		//re-unlock technologies in case we have modified something
		//re-trigger handlers
		for (var i = this.techs.length - 1; i >= 0; i--) {
			var tech = this.techs[i];
			if (!tech.researched) {
				continue;
			}
			if (tech.handler) {
				tech.handler(this.game);
			}

			this.game.unlock(tech.unlocks);
		}
		//re-unlock policies in case we have modified something
		for (var i = this.policies.length - 1; i >= 0; i--) {
			var policy = this.policies[i];
			if (!policy.researched) {
				continue;
			}

			this.game.unlock(policy.unlocks);
		}
	},

	unlockAll: function(){
		for (var i in this.techs) {
			var tech = this.techs[i];
			tech.researched = true;
			tech.unlocked = true;
			this.game.unlock(tech.unlocks);
		}
		for (var i in this.policies) {
			var policy = this.policies[i];
			policy.unlocked = true;
			this.game.unlock(policy.unlocks);
		}

		this.game.msg($I("ui.dev.unlocked.science"));
	},
    /*updateEffectCached: function() {
        var effectsBase = this.effectsBase;
        if (effectsBase){
             effectsBase = this.game.resPool.addBarnWarehouseRatio(effectsBase);
        }

        for (var name in this.effectsCachedExisting) {
             // Add effect from meta
             var effect = 0;
             for (var i = 0; i < this.meta.length; i++){
                var effectMeta = this.getMetaEffect(name, this.meta[i]);
                effect += effectMeta;
             }

             // Previously, catnip demand (or other buildings that both affect the same resource)
             // could have theoretically had more than 100% reduction because they diminished separately,
             // this takes the total effect and diminishes it as a whole.
             if (this.game.isHyperbolic(name) && effect !== 0) {
             effect = this.game.getLimitedDR(effect, 1.0);
             }

             // Add effect from effectsBase
             if (effectsBase && effectsBase[name]) {
             effect += effectsBase[name];
             }

             // Add effect in globalEffectsCached, in addition of other managers
             this.game.globalEffectsCached[name] = typeof(this.game.globalEffectsCached[name]) == "number" ? this.game.globalEffectsCached[name] + effect : effect;
             }
			 }*/
	//update: function(){
	//}
});

//-------- Policy ----------

dojo.declare("classes.ui.PolicyBtnController", com.nuclearunicorn.game.ui.BuildingNotStackableBtnController, {
	defaults: function() {
		var result = this.inherited("defaults", arguments);
		result.tooltipName = true;
		result.simplePrices = false;
		return result;
	},

	getMetadata: function(model){
        if (!model.metaCached){
            model.metaCached = this.game.science.getPolicy(model.options.id);
        }
        return model.metaCached;
	},

	getName: function(model){
		var meta = model.metadata;
		if (meta.blocked){
			var label = "<div class=\"label\"><span class=\"label-content\">" + meta.label + "</span></div>";	
			return label + "<div>" + $I("btn.blocked.capital") + "</div>";
		}

		return this.inherited("getName", arguments);
	},
	getPrices: function(model){
		var meta = model.metadata;
		var policyFakeBought = this.game.getEffect("policyFakeBought");
		var prices = [];
		for (var i = 0; i < meta.prices.length; i++){
            prices.push({
				val: meta.prices[i].val * Math.pow(1.25, policyFakeBought),
				name: meta.prices[i].name
			});
		}
        return prices;
	},
	updateVisible: function(model){
		var meta = model.metadata;
		model.visible = meta.unlocked;
		if (meta.researched && this.game.science.policyToggleResearched){
			model.visible = false;
		}
		if (meta.blocked && this.game.science.policyToggleBlocked){
			model.visible = false;
		}
		//uncomment when no longer debugging the code
		/*
			if (
				(meta.researched || meta.locked) && this.game.science.hideResearched
			){
				model.visible = false;
			}
		*/
	},

	updateEnabled: function(model){
		this.inherited(arguments);
		if (model.metadata.blocked){
			model.enabled = false;
		}
	},

	/**
	 * This function is to be called when the player (or the queue) tries to buy a policy.
	 * Determines if a policy has a specific reason why the player cannot buy it at the current time.
	 * @param model   object   The model representing the policy
	 * @param game    object   The game object
	 * @param skipConfirmation   boolean   If true, policies will be bought without asking the player "are you sure?"
	 * 			If true, this overrides game.opts.noConfirm.
	 * 			If false, respects game.opts.noConfirm.
	 * @return An object with one field:
	 * 	reason	string	If we can't buy it, why not?  If we can buy it, returns
	 *	      	      	"paid-for" regardless of whether we can actually afford it or not.
	 */
	shouldBeBought: function(model, game, skipConfirmation) { //fail checks:
		if (this.game.village.leader && model.metadata.requiredLeaderJob && this.game.village.leader.job != model.metadata.requiredLeaderJob){
			var jobTitle = this.game.village.getJob(model.metadata.requiredLeaderJob).title;
			this.game.msg($I("msg.policy.wrongLeaderJobForResearch", [model.metadata.label, jobTitle]), "important");
			return { reason: "blocked" };

		} else if (model.metadata.name == "transkittenism" && this.game.bld.getBuildingExt("aiCore").meta.effects["aiLevel"] >= 15){
			this.game.msg($I("msg.policy.aiNotMerges"),"alert", "ai");
			return { reason: "blocked" };

		} else if (model.metadata.name == "upfrontPayment" &&
			this.game.resPool.get("necrocorn").value < //Check to see if the player can afford the upfront cost for all active Pacts
				(model.metadata.effects["pactNecrocornUpfrontCost"] * this.game.religion.pactsManager.countActivePacts()) + //requiredPayment
				this.getPrices(model)[0].val ) { //costOfThisPolicy, which takes into account increase from Pacifism Challenge
			var requiredPayment = model.metadata.effects["pactNecrocornUpfrontCost"] * this.game.religion.pactsManager.countActivePacts(); //This code duplication makes me frowny
			this.game.msg($I("msg.policy.cannotPayUpfront", [requiredPayment, this.game.resPool.get("necrocorn").title]), "important");
			return { reason: "blocked" };

		} else if (model.metadata.blocked != true) {
             for (var i = 0; i < model.metadata.blocks.length; i++){
                if (this.game.science.getPolicy(model.metadata.blocks[i]).researched){
                    model.metadata.blocked = true;
					return { reason: "blocked" };
                }
			}
			if (game.opts.noConfirm || skipConfirmation) {
				return { reason: "paid-for" };
			}
			return { reason: "require-confirmation" };
		}
		//Else, the policy was blocked:
		return { reason: "blocked" };
	},
	buyItem: function(model, event) {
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
		var extendedInfo = this.shouldBeBought(model, this.game, event && event.boughtByQueue /*skipConfirmation*/);
		
		if (extendedInfo.reason == 'require-confirmation'){
			var def = new dojo.Deferred();
			var self = this;
			self.game.ui.confirm($I("policy.confirmation.title"), $I("policy.confirmation.title"), function() {
				self._buyItem_step2(model);
				def.callback({itemBought: true, reason: "paid-for"});
			}, function() {
				def.callback({itemBought: false, reason: "player-denied"});
			});
			return {
				itemBought: false,
				reason: 'require-confirmation',
				def: def
			};
		} else if (extendedInfo.reason !== "paid-for"){
			return {
				itemBought: false,
				reason: extendedInfo.reason
			};
		} else {
			this._buyItem_step2(model);
			return {
				itemBought: true,
				reason: (this.game.devMode ? "dev-mode" : "paid-for")
			};
		}
	},

	_buyItem_step2: function(model){
		this.payPrice(model);
		this.onPurchase(model);
		var meta = model.metadata;
		if (meta.calculateEffects){
			model.metadata.calculateEffects(meta, this.game);
		}
		this.game.render();
	},

	onPurchase: function(model){
		this.inherited(arguments);
		var meta = model.metadata;
			if (meta.blocks){
				for (var i in meta.blocks){
					var policy = this.game.science.getPolicy( meta.blocks[i]);
					policy.blocked = true;
				}
			}
			if (meta.onResearch){
				meta.onResearch(this.game);
			}
		}
});

dojo.declare("classes.ui.PolicyPanel", com.nuclearunicorn.game.ui.Panel, {

	toggleResearchedSpan: null,
	toggleBlockedSpan: null,

	render: function(container){
		var content = this.inherited("render", arguments),
			self = this;
		var msgBox = dojo.create("span", { style: { display: "inline-block", marginBottom: "10px", width: "50%"}}, content);
		msgBox.innerHTML = $I("msg.policy.exclusivity");

		var div = dojo.create("div", { style: { float: "right"}}, content);

		this.toggleResearchedSpan = dojo.create("span", null, div);

		var groupCheckbox = dojo.create("input", {
            id : "policyToggleResearched",
            type: "checkbox",
            checked: this.game.science.policyToggleResearched,
            style: {
                //display: hasCivil ? "" : "none"
            }
        }, this.toggleResearchedSpan);

        dojo.connect(groupCheckbox, "onclick", this, function(){
            this.game.science.policyToggleResearched = !this.game.science.policyToggleResearched;

		  this.update(); //Update policy panel UI
        });

		dojo.create("label", { innerHTML: $I("science.policyToggleResearched.label") + "<br>", for: "policyToggleResearched"}, this.toggleResearchedSpan);

		this.toggleBlockedSpan = dojo.create("span", null, div);

		var groupCheckbox1 = dojo.create("input", {
            id : "policyToggleBlocked",
            type: "checkbox",
            checked: this.game.science.policyToggleBlocked,
            style: {
                //display: hasCivil ? "" : "none"
            }
        }, this.toggleBlockedSpan);

        dojo.connect(groupCheckbox1, "onclick", this, function(){
            this.game.science.policyToggleBlocked = !this.game.science.policyToggleBlocked;

		  this.update(); //Update policy panel UI
        });

        dojo.create("label", { innerHTML: $I("science.policyToggleBlocked.label"), for: "policyToggleBlocked"}, this.toggleBlockedSpan);


		var controller = new classes.ui.PolicyBtnController(this.game);
		dojo.forEach(this.game.science.policies, function(policy, i){
			var button =
				new com.nuclearunicorn.game.ui.BuildingResearchBtn({
					id: policy.name, controller: controller}, self.game);
			button.render(content);
			self.addChild(button);
		});

		dojo.create("div", { style: { clear: "both"}}, content);
	},

	update: function() {
		this.inherited(arguments);
		
		var allPolicies = this.game.science.policies;

		//Set this entire panel to only be visible if at least 1 policy is unlocked:
		dojo.style(this.panelDiv, "display", dojo.some(allPolicies, function(policy) {return policy.unlocked;}) ? "block" : "none" );

		//Set the "toggle researched policies" checkbox to only be visible if at least 1 policy would be affected by it:
		dojo.style(this.toggleResearchedSpan, "display", dojo.some(allPolicies,
			function(policy) {return policy.researched;}) ? "block" : "none" );

		//Set the "toggle blocked policies" checkbox to only be visible if at least 1 policy would be affected by it:
		dojo.style(this.toggleBlockedSpan, "display", dojo.some(allPolicies,
			function(policy) {return policy.blocked;}) ? "block" : "none" );
	},
});

dojo.declare("com.nuclearunicorn.game.ui.TechButtonController", com.nuclearunicorn.game.ui.BuildingNotStackableBtnController, {

	defaults: function() {
		var result = this.inherited("defaults", arguments);
		result.tooltipName = true;
		result.simplePrices = false;
		return result;
	},

	getType: function(){
		return "tech";
	},

	getMetadata: function(model){
        if (!model.metaCached){
            model.metaCached = this.game.science.get(model.options.id);
        }
        return model.metaCached;
    },

	getPrices: function(model) {
		//I want to avoid duplicate code if possible
		return this.game.science.getPrices(model.metadata);
	},

	updateVisible: function(model){
		var meta = model.metadata;
		model.visible = meta.unlocked;

		if (meta.researched && this.game.science.hideResearched){
			model.visible = false;
		}
	}
});

dojo.declare("com.nuclearunicorn.game.ui.tab.Library", com.nuclearunicorn.game.ui.tab, {

	metaphysicsPanel: null,

	render: function(tabContainer){

		this.buttons = [];

		var hasCivil = this.game.science.get("civil");

		//--------------------------------------------------------------------
		var div = dojo.create("div", { style: { float: "right"}}, tabContainer);
		var groupCheckbox = dojo.create("input", {
			id : "toggleResearched",
			type: "checkbox",
			checked: this.game.science.hideResearched,
			style: {
				display: hasCivil ? "" : "none"
			}
		}, div);

		dojo.connect(groupCheckbox, "onclick", this, function(){
			this.game.science.hideResearched = !this.game.science.hideResearched;

			dojo.empty(tabContainer);
			this.render(tabContainer);
		});

		dojo.create("label", { innerHTML: $I("science.toggleResearched.label"), for: "toggleResearched"}, div);
		//---------------------------------------------------------------------

		var table = dojo.create("table", { className: "table", style:{
			width: "100%"
		}}, tabContainer);

		dojo.create("tr", null, table);

		var tdTop = dojo.create("td", { colspan: 2 },
			dojo.create("tr", null, table));

		this.tdTop = tdTop;


		var tr = dojo.create("tr", null, table)/*,
			tdLeft = dojo.create("td", null, tr),
			tdRight = dojo.create("td", null, tr)*/;


		for (var i = 0; i < this.game.science.techs.length; i++){
			var tech = this.game.science.techs[i];

			var btn = this.createTechBtn(tech);

			btn.updateVisible();
			btn.updateEnabled();

			this.addButton(btn);
			btn.render(tr);
		}

		//-------------- policies ----------------

		this.policyPanel = new classes.ui.PolicyPanel($I("policy.panel.label"), this.game.science);
		this.policyPanel.game = this.game;
		// this.policyPanel.policyToggleBlocked = this.game.science.policyToggleBlocked;
		// this.policyPanel.policyToggleResearched = this.game.science.policyToggleResearched;
		this.policyPanel.render(tabContainer);

		//------------ metaphysics ----------------
		this.metaphysicsPanel = null;

		var showMetaphysics = this.game.science.get("metaphysics").researched && this.game.resPool.get("paragon").value > 0;
		if (!showMetaphysics){
			for (var i = this.game.prestige.perks.length - 1; i >= 0; i--){
				var perk = this.game.prestige.perks[i];
				if (perk.researched){
					showMetaphysics = true;
					break;
				}
			}
		}

		if (showMetaphysics){
			this.metaphysicsPanel = new classes.ui.PrestigePanel($I("prestige.panel.label"), this.game.prestige);
			this.metaphysicsPanel.game = this.game;
			this.metaphysicsPanel.render(tabContainer);
		}
		if (this.game.detailedPollutionInfo){
			this.detailedPollutionInfo = dojo.create("span", { style: { display: "inline-block", marginBottom: "20px"}}, tabContainer);
		}
		this.update();
	},

	update: function(){
		this.inherited(arguments);

		if (this.metaphysicsPanel){
			this.metaphysicsPanel.update();
		}
		if (this.policyPanel){
			this.policyPanel.update();
		}
		//detailedPollutionInfo is temporary tag. Don't replace lines belov with i18n lines!
		if (this.game.detailedPollutionInfo){
			if (this.detailedPollutionInfo){

				this.detailedPollutionInfo.innerHTML = this.game.bld.getDetailedPollutionInfo(); 
			}
		}
	},
	
	constructor: function(tabName, game){
		this.game = game;
	},

	createTechBtn: function(tech){
		var controller = new com.nuclearunicorn.game.ui.TechButtonController(this.game);
		var btn = new com.nuclearunicorn.game.ui.BuildingResearchBtn({id: tech.name, controller: controller}, this.game);
		return btn;
	}
});
