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
Action:'Flitting|Insectivore|Perching|Diving|Picking|Sweeping|Dabbling|Soaring|Stalking',
Mark:'Eye-ring|Throat patch|Crest|Wing panel|Cap|Mask|Breast band|Streaks|Wing bars|Eyebrow|Contrasting flanks'}
const zones='Crown,Face,Throat,Breast,Belly,Back,Wing,Rump,Tail,Bill,Legs'.split(',')
const palette={Black:'#25292a',White:'#ffffff',Grey:'#969fa3',Brown:'#825636',Buff:'#dfc695',Chestnut:'#a94b24',Red:'#df4330',Pink:'#ef9fa6',Orange:'#f3922b',Yellow:'#efcd30',Green:'#638749',Blue:'#2881b9',Purple:'#79598e'}
const key='KWSBFCRPOYGUV'
const profiles=fieldData.map(([id,lo,hi,t,c,tip,check,url,image,credit,source])=>({bird:birds[id],id,lo,hi,t:[...t].map(k=>k==='-'?null:parseInt(k,16)),c:c.split(' ').map(x=>[...x].filter(k=>key.includes(k)).map(k=>Object.keys(palette)[key.indexOf(k)])),tip,check,url,image,credit,source}))
const lookup=new Map(profiles.map((p,i)=>[p.bird,i]))
// Original vector artwork from the approved identification sheet.
const optionArt={
 "2": [
  "<defs><linearGradient id=\"plumage0\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop stop-color=\"#83a695\"/><stop offset=\".64\" stop-color=\"#597e70\"/><stop offset=\"1\" stop-color=\"#365b50\"/></linearGradient><linearGradient id=\"keratin0\" gradientUnits=\"userSpaceOnUse\" x1=\"-33\" x2=\"4\"><stop stop-color=\"#658978\"/><stop offset=\".52\" stop-color=\"#a3c1b1\"/><stop offset=\"1\" stop-color=\"#c4dbcf\"/></linearGradient></defs><path fill=\"url(#plumage0)\" d=\"M-94 43 C-87 32 -81 25 -81 8 C-81 -19 -67 -36 -46 -36 C-25 -36 -27 -5.618 -21 -5 L-21 6 C-28 8 -35 19 -32 29 C-30 36 -26 40 -25 44 Q-58 53 -94 43Z\"/><path fill=\"url(#keratin0)\" d=\"M-21 -5L47 2L-21 6 Q-38 0 -21 -5Z\"/><circle cx=\"-43\" cy=\"-10\" r=\"7.6\" fill=\"#c4dbcf\"/><circle cx=\"-43\" cy=\"-10\" r=\"4.65\" fill=\"#11241d\"/>",
  "<defs><linearGradient id=\"plumage1\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop stop-color=\"#83a695\"/><stop offset=\".64\" stop-color=\"#597e70\"/><stop offset=\"1\" stop-color=\"#365b50\"/></linearGradient><linearGradient id=\"keratin1\" gradientUnits=\"userSpaceOnUse\" x1=\"-33\" x2=\"4\"><stop stop-color=\"#658978\"/><stop offset=\".52\" stop-color=\"#a3c1b1\"/><stop offset=\"1\" stop-color=\"#c4dbcf\"/></linearGradient></defs><path fill=\"url(#plumage1)\" d=\"M-94 43 C-87 32 -81 25 -81 8 C-81 -19 -67 -36 -46 -36 C-25 -36 -27 -17.082 -24 -15 L-23 17 C-28 19 -35 19 -32 29 C-30 36 -26 40 -25 44 Q-58 53 -94 43Z\"/><path fill=\"url(#keratin1)\" d=\"M-24 -15L25 2L-23 17 Q-38 0 -24 -15Z\"/><circle cx=\"-43\" cy=\"-10\" r=\"7.6\" fill=\"#c4dbcf\"/><circle cx=\"-43\" cy=\"-10\" r=\"4.65\" fill=\"#11241d\"/>",
  "<defs><linearGradient id=\"plumage2\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop stop-color=\"#83a695\"/><stop offset=\".64\" stop-color=\"#597e70\"/><stop offset=\"1\" stop-color=\"#365b50\"/></linearGradient><linearGradient id=\"keratin2\" gradientUnits=\"userSpaceOnUse\" x1=\"-33\" x2=\"4\"><stop stop-color=\"#658978\"/><stop offset=\".52\" stop-color=\"#a3c1b1\"/><stop offset=\"1\" stop-color=\"#c4dbcf\"/></linearGradient></defs><path fill=\"url(#plumage2)\" d=\"M-94 43 C-87 32 -81 25 -81 8 C-81 -19 -67 -36 -46 -36 C-25 -36 -27 -11.624 -22 -11 L-22 11 C-28 13 -35 19 -32 29 C-30 36 -26 40 -25 44 Q-58 53 -94 43Z\"/><path fill=\"url(#keratin2)\" d=\"M-22 -11L93 1L-22 11 Q-38 0 -22 -11Z\"/><circle cx=\"-43\" cy=\"-10\" r=\"7.6\" fill=\"#c4dbcf\"/><circle cx=\"-43\" cy=\"-10\" r=\"4.65\" fill=\"#11241d\"/>",
  "<defs><linearGradient id=\"plumage3\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop stop-color=\"#83a695\"/><stop offset=\".64\" stop-color=\"#597e70\"/><stop offset=\"1\" stop-color=\"#365b50\"/></linearGradient><linearGradient id=\"keratin3\" gradientUnits=\"userSpaceOnUse\" x1=\"-33\" x2=\"4\"><stop stop-color=\"#658978\"/><stop offset=\".52\" stop-color=\"#a3c1b1\"/><stop offset=\"1\" stop-color=\"#c4dbcf\"/></linearGradient></defs><path fill=\"url(#plumage3)\" d=\"M-94 43 C-87 32 -81 25 -81 8 C-81 -19 -67 -36 -46 -36 C-25 -36 -27 -9.62 -24 -11 L-22 11 C-28 13 -35 19 -32 29 C-30 36 -26 40 -25 44 Q-58 53 -94 43Z\"/><path fill=\"url(#keratin3)\" d=\"M-24 -11C10 -19 25 -5 12 23Q10 6 -6 7L-22 11 Q-38 0 -24 -11Z\"/><circle cx=\"-43\" cy=\"-10\" r=\"7.6\" fill=\"#c4dbcf\"/><circle cx=\"-43\" cy=\"-10\" r=\"4.65\" fill=\"#11241d\"/>",
  "<defs><linearGradient id=\"plumage4\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop stop-color=\"#83a695\"/><stop offset=\".64\" stop-color=\"#597e70\"/><stop offset=\"1\" stop-color=\"#365b50\"/></linearGradient><linearGradient id=\"keratin4\" gradientUnits=\"userSpaceOnUse\" x1=\"-33\" x2=\"4\"><stop stop-color=\"#658978\"/><stop offset=\".52\" stop-color=\"#a3c1b1\"/><stop offset=\"1\" stop-color=\"#c4dbcf\"/></linearGradient></defs><path fill=\"url(#plumage4)\" d=\"M-94 43 C-87 32 -81 25 -81 8 C-81 -19 -67 -36 -46 -36 C-25 -36 -27 -5.42 -21 -5 L-21 5 C-28 7 -35 19 -32 29 C-30 36 -26 40 -25 44 Q-58 53 -94 43Z\"/><path fill=\"url(#keratin4)\" d=\"M-21 -5Q43 3 91 -28Q61 3 -21 5 Q-38 0 -21 -5Z\"/><circle cx=\"-43\" cy=\"-10\" r=\"7.6\" fill=\"#c4dbcf\"/><circle cx=\"-43\" cy=\"-10\" r=\"4.65\" fill=\"#11241d\"/>",
  "<defs><linearGradient id=\"plumage5\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop stop-color=\"#83a695\"/><stop offset=\".64\" stop-color=\"#597e70\"/><stop offset=\"1\" stop-color=\"#365b50\"/></linearGradient><linearGradient id=\"keratin5\" gradientUnits=\"userSpaceOnUse\" x1=\"-33\" x2=\"4\"><stop stop-color=\"#658978\"/><stop offset=\".52\" stop-color=\"#a3c1b1\"/><stop offset=\"1\" stop-color=\"#c4dbcf\"/></linearGradient></defs><path fill=\"url(#plumage5)\" d=\"M-94 43 C-87 32 -81 25 -81 8 C-81 -19 -67 -36 -46 -36 C-25 -36 -27 -6 -21 -6 L-21 6 C-28 8 -35 19 -32 29 C-30 36 -26 40 -25 44 Q-58 53 -94 43Z\"/><path fill=\"url(#keratin5)\" d=\"M-21 -6Q65 -8 91 35Q61 0 -21 6 Q-38 0 -21 -6Z\"/><circle cx=\"-43\" cy=\"-10\" r=\"7.6\" fill=\"#c4dbcf\"/><circle cx=\"-43\" cy=\"-10\" r=\"4.65\" fill=\"#11241d\"/>",
  "<defs><linearGradient id=\"plumage6\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop stop-color=\"#83a695\"/><stop offset=\".64\" stop-color=\"#597e70\"/><stop offset=\"1\" stop-color=\"#365b50\"/></linearGradient><linearGradient id=\"keratin6\" gradientUnits=\"userSpaceOnUse\" x1=\"-33\" x2=\"4\"><stop stop-color=\"#658978\"/><stop offset=\".52\" stop-color=\"#a3c1b1\"/><stop offset=\"1\" stop-color=\"#c4dbcf\"/></linearGradient></defs><path fill=\"url(#plumage6)\" d=\"M-94 43 C-87 32 -81 25 -81 8 C-81 -19 -67 -36 -46 -36 C-25 -36 -27 -5.09 -21 -5 L-21 5 C-28 7 -35 19 -32 29 C-30 36 -26 40 -25 44 Q-58 53 -94 43Z\"/><path fill=\"url(#keratin6)\" d=\"M-21 -5L49 -4C62 -4 64 -14 79 -13C99 -12 99 13 79 13C65 14 63 5 49 5L-21 5 Q-38 0 -21 -5Z\"/><circle cx=\"-43\" cy=\"-10\" r=\"7.6\" fill=\"#c4dbcf\"/><circle cx=\"-43\" cy=\"-10\" r=\"4.65\" fill=\"#11241d\"/>",
  "<defs><linearGradient id=\"plumage7\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop stop-color=\"#83a695\"/><stop offset=\".64\" stop-color=\"#597e70\"/><stop offset=\"1\" stop-color=\"#365b50\"/></linearGradient><linearGradient id=\"keratin7\" gradientUnits=\"userSpaceOnUse\" x1=\"-33\" x2=\"4\"><stop stop-color=\"#658978\"/><stop offset=\".52\" stop-color=\"#a3c1b1\"/><stop offset=\"1\" stop-color=\"#c4dbcf\"/></linearGradient></defs><path fill=\"url(#plumage7)\" d=\"M-94 43 C-87 32 -81 25 -81 8 C-81 -19 -67 -36 -46 -36 C-25 -36 -27 -11.54 -23 -11 L-24 10 C-28 12 -35 19 -32 29 C-30 36 -26 40 -25 44 Q-58 53 -94 43Z\"/><path fill=\"url(#keratin7)\" d=\"M-23 -11Q4 -6 32 -10Q63 -13 70 1Q70 17 34 13L-24 10 Q-38 0 -23 -11Z\"/><circle cx=\"-43\" cy=\"-10\" r=\"7.6\" fill=\"#c4dbcf\"/><circle cx=\"-43\" cy=\"-10\" r=\"4.65\" fill=\"#11241d\"/>"
 ],
 "5": ["<path d=\"M-29 -52L-57 48Q-57 52 -52 52H52Q57 52 57 48L29 -52Z\"/><path d=\"M-18 -45L-32 47M18 -45L32 47M0 -45V47\" fill=\"none\" stroke=\"#597e70\" stroke-width=\"3.5\"/><path d=\"M-28 -52Q0 -42 28 -52L24 -33Q0 -21 -24 -33Z\" fill=\"#86ac99\"/>", "<path d=\"M-29 -52L-56 30C-37 62 37 62 56 30L29 -52Z\"/><path d=\"M-18 -45L-32 40M18 -45L32 40M0 -45V47\" fill=\"none\" stroke=\"#597e70\" stroke-width=\"3.5\"/><path d=\"M-28 -52Q0 -42 28 -52L24 -33Q0 -21 -24 -33Z\" fill=\"#86ac99\"/>", "<path d=\"M-29 -52L-57 52Q-27 48 0 25Q27 48 57 52L29 -52Z\"/><path d=\"M-18 -45L-32 38M18 -45L32 38M0 -45V20\" fill=\"none\" stroke=\"#597e70\" stroke-width=\"3.5\"/><path d=\"M-28 -52Q0 -42 28 -52L24 -33Q0 -21 -24 -33Z\" fill=\"#86ac99\"/>", "<path d=\"M-29 -52Q-41 -5 -68 53Q-30 35 0 -15Q30 35 68 53Q41 -5 29 -52Z\"/><path d=\"M-18 -45L-32 14M18 -45L32 14M0 -45V-21\" fill=\"none\" stroke=\"#597e70\" stroke-width=\"3.5\"/><path d=\"M-28 -52Q0 -42 28 -52L24 -33Q0 -21 -24 -33Z\" fill=\"#86ac99\"/>", "<path d=\"M-29 -52L-52 7Q-30 35 0 55Q30 35 52 7L29 -52Z\"/><path d=\"M-18 -45L-32 21M18 -45L32 21M0 -45V47\" fill=\"none\" stroke=\"#597e70\" stroke-width=\"3.5\"/><path d=\"M-28 -52Q0 -42 28 -52L24 -33Q0 -21 -24 -33Z\" fill=\"#86ac99\"/>"],
 "7": [
  "<g transform=\"translate(0 11) rotate(-47)\"><path d=\"M0 0V-35.28\" stroke=\"#bfd5c9\" stroke-width=\"6\"/></g><g transform=\"translate(0 11) rotate(0)\"><path d=\"M0 0V-42\" stroke=\"#bfd5c9\" stroke-width=\"6\"/></g><g transform=\"translate(0 11) rotate(47)\"><path d=\"M0 0V-35.28\" stroke=\"#bfd5c9\" stroke-width=\"6\"/></g><g transform=\"translate(0 11) rotate(163)\"><path d=\"M0 0V-27\" stroke=\"#bfd5c9\" stroke-width=\"6\"/></g>",
  "<g transform=\"translate(0 11) rotate(-47)\"><path d=\"M0 0V-54.6\" stroke=\"#bfd5c9\" stroke-width=\"4\"/></g><g transform=\"translate(0 11) rotate(0)\"><path d=\"M0 0V-65\" stroke=\"#bfd5c9\" stroke-width=\"4\"/></g><g transform=\"translate(0 11) rotate(47)\"><path d=\"M0 0V-54.6\" stroke=\"#bfd5c9\" stroke-width=\"4\"/></g><g transform=\"translate(0 11) rotate(163)\"><path d=\"M0 0V-27\" stroke=\"#bfd5c9\" stroke-width=\"4\"/></g>",
  "<path d=\"M0 11L-42 -25Q-19 -21 0 -48Q19 -21 42 -25Z\" fill=\"#94b6a5\"/><g transform=\"translate(0 11) rotate(-47)\"><path d=\"M0 0V-47.04\" stroke=\"#bfd5c9\" stroke-width=\"5\"/></g><g transform=\"translate(0 11) rotate(0)\"><path d=\"M0 0V-56\" stroke=\"#bfd5c9\" stroke-width=\"5\"/></g><g transform=\"translate(0 11) rotate(47)\"><path d=\"M0 0V-47.04\" stroke=\"#bfd5c9\" stroke-width=\"5\"/></g><g transform=\"translate(0 11) rotate(163)\"><path d=\"M0 0V-27\" stroke=\"#bfd5c9\" stroke-width=\"5\"/></g>",
  "<g transform=\"translate(0 11) rotate(-47)\"><path d=\"M0 0V-27.72\" stroke=\"#bfd5c9\" stroke-width=\"12\"/><path d=\"M-6 -32Q-4 -55 18 -49Q4 -44 6 -31Z\"/></g><g transform=\"translate(0 11) rotate(0)\"><path d=\"M0 0V-33\" stroke=\"#bfd5c9\" stroke-width=\"12\"/><path d=\"M-6 -32Q-4 -55 18 -49Q4 -44 6 -31Z\"/></g><g transform=\"translate(0 11) rotate(47)\"><path d=\"M0 0V-27.72\" stroke=\"#bfd5c9\" stroke-width=\"12\"/><path d=\"M-6 -32Q-4 -55 18 -49Q4 -44 6 -31Z\"/></g><g transform=\"translate(0 11) rotate(163)\"><path d=\"M0 0V-27\" stroke=\"#bfd5c9\" stroke-width=\"12\"/><path d=\"M-6 -32Q-4 -55 18 -49Q4 -44 6 -31Z\"/></g>",
  "<g transform=\"translate(0 11) rotate(-47)\"><path d=\"M0 0V-39.48\" stroke=\"#bfd5c9\" stroke-width=\"4\"/><path d=\"M0 -3Q-16 -12 -3 -18Q-15 -31 0 -35Q-10 -42 0 -48Q10 -42 0 -35Q15 -31 3 -18Q16 -12 0 -3Z\"/></g><g transform=\"translate(0 11) rotate(0)\"><path d=\"M0 0V-47\" stroke=\"#bfd5c9\" stroke-width=\"4\"/><path d=\"M0 -3Q-16 -12 -3 -18Q-15 -31 0 -35Q-10 -42 0 -48Q10 -42 0 -35Q15 -31 3 -18Q16 -12 0 -3Z\"/></g><g transform=\"translate(0 11) rotate(47)\"><path d=\"M0 0V-39.48\" stroke=\"#bfd5c9\" stroke-width=\"4\"/><path d=\"M0 -3Q-16 -12 -3 -18Q-15 -31 0 -35Q-10 -42 0 -48Q10 -42 0 -35Q15 -31 3 -18Q16 -12 0 -3Z\"/></g><g transform=\"translate(0 11) rotate(163)\"><path d=\"M0 0V-27\" stroke=\"#bfd5c9\" stroke-width=\"4\"/><path d=\"M0 -3Q-16 -12 -3 -18Q-15 -31 0 -35Q-10 -42 0 -48Q10 -42 0 -35Q15 -31 3 -18Q16 -12 0 -3Z\"/></g>"
 ],
 "8": [
  "<path d=\"M-80 -5Q-28 -40 87 -44Q32 -18 6 20Q-35 31 -80 26Z\"/>",
  "<path d=\"M-80 -10Q-42 -36 34 -36C91 -36 93 -4 57 17Q15 42 -80 29Z\"/>",
  "<path d=\"M-80 -22Q-4 -45 58 -38Q83 -26 79 24Q48 42 -80 36Z\"/>",
  "<path d=\"M-80 -12Q-33 -31 4 -32L65 -54Q80 -54 36 -29L81 -39Q100 -36 44 -16L86 -20Q97 -15 46 -3L82 -1Q94 6 42 10L72 18Q77 29 29 24L5 31Q-39 39 -80 29Z\"/>"
 ]
}
function optionIcon(i,j){
 const box=i===7?'-84 -64 168 128':'-102 -63 204 126'
 return '<svg aria-hidden="true" focusable="false" viewBox="'+box+'" fill="#bfd5c9" stroke-linejoin="round" stroke-linecap="round">'+optionArt[i][j]+'</svg>'
}
// Balance the last row without stretching any individual option.
function arrangeTiles(panel){
 const width=panel.clientWidth
 if(!width)return
 const cols=width>=475?5:width>=356?4:width>=258?3:2
 panel.style.setProperty('--columns',cols)
 for(const group of panel.querySelectorAll('.tiles')){
  const buttons=[...group.children],rows=Math.ceil(buttons.length/cols)
  let left=buttons.length,idx=0
  for(let row=0;row<rows;row++){
   const count=Math.ceil(left/(rows-row))
   for(let j=0;j<count;j++){
    buttons[idx++].style.gridColumn=(cols-count+1+2*j)+' / span 2'
   }
   left-=count
  }
 }
}
const tileObserver=new ResizeObserver(changes=>changes.forEach(({target})=>arrangeTiles(target)))
tileObserver.observe(shape);tileObserver.observe(context)
