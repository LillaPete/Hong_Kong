const traits={
Build:'Slender|Medium|Stocky',
'Bill vs head':'Short|About equal|Longer',
'Bill shape':'Fine|Cone|Dagger|Hooked|Upturned|Downcurved|Spoon|Broad duck',
Neck:'Short|Medium|Long',
'Tail length':'Short|Medium|Long',
'Tail tip':'Square|Rounded|Shallow fork|Deep fork|Pointed',
Legs:'Very short|Short|Medium|Long|Very long',
Feet:'Perching|Long toes|Webbed|Talons|Lobed',
Wings:'Pointed|Rounded|Broad|Fingered',
Place:'Trees|Reeds|Open air|Mudflat|Pond|Channel',
Action:'Flitting|Catching insects|Perching|Diving|Picking|Sweeping|Dabbling|Soaring|Stalking',
Mark:'Eye-ring|Throat patch|Crest|Wing panel|Cap|Mask|Breast band|Streaks|Wing bars|Eyebrow|Contrasting flanks'}
const zones='Crown,Face,Throat,Breast,Belly,Back,Wing,Rump,Tail,Bill,Legs'.split(',')
const palette={Black:'#25292a',White:'#ffffff',Grey:'#969fa3',Brown:'#825636',Buff:'#dfc695',Chestnut:'#a94b24',Red:'#df4330',Pink:'#ef9fa6',Orange:'#f3922b',Yellow:'#efcd30',Green:'#638749',Blue:'#2881b9',Purple:'#79598e'}
const rows=[
["Swinhoe's White-eye",11,12,'100010001000','GY G Y W W G G G G K S','Look for a white ring all the way round the eye. The yellow throat and vent frame a pale belly.','A yellow-browed warbler has a stripe over the eye.','0360/043400'],
['Barn Swallow',17,19,'000023000211','U U C K W U U U U K K','Long outer tail streamers, a rusty throat and a dark band across the chest.','Young birds have shorter streamers. Check for a dark rump, unlike a red-rumped swallow.','0300/036500'],
['Red-whiskered Bulbul',18,20,'000021101022','K WR W W W B B B BK K K','Find the high pointed black crest, then the little red patch behind the eye.','The red under-tail patch can be hidden. Chinese Bulbul has a white nape.','0290/036000'],
['White-throated Kingfisher',26,29,'222000001521','C C W W C U U U U R R','A huge red dagger bill sits above a white bib. Look for electric blue wings against chestnut sides.','Black-capped Kingfisher has a black crown and a white collar.','0200/028000'],
['Black-winged Stilt',33,36,'020100310343','WK W W W W K K W W K P','Pink legs extend far beyond a tiny body. The thin black bill is straight.','Head markings vary. An avocet has a curved bill and pale blue-grey legs.','0080/009800'],
['Pied Avocet',42,45,'024100220354','K W W W W WK WK W W K SU','Follow the fine black bill to its upturned tip. Look for black arcs across white wings.','A stilt has a straight bill. Both can sweep their bills through water.','0080/009900'],
['Northern Shoveler',44,51,'21700002046a','G G G W C W S K K K O','Adult drake in breeding plumage. Dark green head, white chest and chestnut flanks.','Females are mottled brown. The enormous broad-ended bill works for both sexes.','0020/001400'],
['Black Kite',44,66,'103012133277','B B B B B B B B B K Y','Watch the tail twist as the bird circles. The shallow fork can vanish when the tail fans out.','A buzzard has a rounded fan. Check the kite’s angled wings and long fingers.','0180/026100'],
['Black-faced Spoonbill',60,79,'126200212455','W K W W W W W W W K K','Trace the broad dark spoon bill back to the black bare face. The eye sits in the dark patch.','Eurasian Spoonbill usually shows a pale face around the eye. Look closely at resting flocks.','0160/021900'],
['Gray Heron',90,98,'022200212487','WK W W WS W S S S S Y SB','Black stripe behind the eye, grey back and dark streaks down the front of the neck.','In flight the neck folds back. Spoonbills fly with the neck outstretched.','0170/023100']]
const key='KWSBFC RPOYGUV'.replace(' ','')
const profiles=rows.map(([name,lo,hi,t,c,tip,check,url])=>({bird:birds.find(b=>b[0]==name),lo,hi,t:[...t].map((v,i)=>parseInt(v,16)+(i===6?1:0)),c:c.split(' ').map(x=>[...x].map(k=>Object.keys(palette)[key.indexOf(k)])),tip,check,url}))
