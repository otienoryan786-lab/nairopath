/** NairoPath graph dataset: editable local snapshot for Nairobi CBD and adjacent hubs. */
export const NAIROBI_NODES=[
 {id:'knh',name:'KNH / Ngong Road Terminus',lat:-1.3017,lng:36.8055,category:'medical'},
 {id:'masi',name:'Masi / Ngong Road Corridor',lat:-1.3034,lng:36.7934,category:'transport'},
 {id:'railway',name:'Nairobi Central Railway Station',lat:-1.2918,lng:36.8261,category:'transport'},
 {id:'archives',name:'Kenya National Archives / Tom Mboya',lat:-1.2841,lng:36.8251,category:'landmark'},
 {id:'ambassadeur',name:'Ambassadeur Bus Stage',lat:-1.2847,lng:36.8282,category:'stage'},
 {id:'uon',name:'University of Nairobi Main Gate',lat:-1.2798,lng:36.8175,category:'education'},
 {id:'kicc',name:'KICC / Uhuru Highway',lat:-1.2893,lng:36.8219,category:'landmark'},
 {id:'otc',name:'OTC Bus Terminus',lat:-1.2818,lng:36.8247,category:'stage'}
];

export const NAIROBI_EDGES=[
 {from:'knh',to:'masi',meters:720,surface:'paved_smooth',gradient:2,stepCm:0,stairs:false,tactile:true,drain:false,decibels:72,crowd:4,shade:true,seating:true,description:'Use the low-kerb Ngong Road pedestrian link. Shaded sections and marked crossings are available.'},
 {from:'masi',to:'kicc',meters:2900,surface:'paved_smooth',gradient:4,stepCm:2,stairs:false,tactile:true,drain:false,decibels:78,crowd:6,shade:false,seating:true,description:'Board a low-floor bus where available. Exit near KICC and follow the continuous pavement.'},
 {from:'knh',to:'railway',meters:2400,surface:'paved_smooth',gradient:3,stepCm:0,stairs:false,tactile:true,drain:false,decibels:65,crowd:3,shade:true,seating:true,description:'Board a low-floor vehicle at KNH. The railway terminus approach has ramped kerbs.'},
 {from:'railway',to:'kicc',meters:480,surface:'paved_smooth',gradient:1,stepCm:2,stairs:false,tactile:true,drain:false,decibels:69,crowd:5,shade:false,seating:false,description:'Cross via the designated link toward Uhuru Highway. Keep inside the marked pedestrian line.'},
 {from:'railway',to:'archives',meters:850,surface:'broken_pavement',gradient:6,stepCm:15,stairs:false,tactile:false,drain:true,decibels:88,crowd:9,shade:false,seating:false,description:'Caution: uneven slabs and open drainage near the Haile Selassie / Tom Mboya area.'},
 {from:'archives',to:'ambassadeur',meters:180,surface:'paved_smooth',gradient:1,stepCm:2,stairs:false,tactile:false,drain:false,decibels:92,crowd:10,shade:false,seating:false,description:'Use the Moi Avenue crossing. Noise and crowd pressure are high during peak hours.'},
 {from:'ambassadeur',to:'uon',meters:1100,surface:'paved_smooth',gradient:3,stepCm:0,stairs:false,tactile:true,drain:false,decibels:55,crowd:4,shade:true,seating:true,description:'Walk north along University Way. The pavement has ramped kerb cutouts.'},
 {from:'kicc',to:'archives',meters:620,surface:'paved_smooth',gradient:2,stepCm:0,stairs:false,tactile:true,drain:false,decibels:74,crowd:6,shade:true,seating:true,description:'The KICC–Archives link has a continuous pavement and several shaded resting points.'},
 {from:'archives',to:'otc',meters:420,surface:'broken_pavement',gradient:5,stepCm:8,stairs:false,tactile:false,drain:true,decibels:86,crowd:8,shade:false,seating:false,description:'Watch for broken paving and market obstructions near OTC.'},
 {from:'otc',to:'uon',meters:950,surface:'unpaved_dirt',gradient:7,stepCm:10,stairs:false,tactile:false,drain:true,decibels:82,crowd:7,shade:false,seating:false,description:'This connector may become dusty or muddy. It is unsuitable during heavy rain.'}
];
