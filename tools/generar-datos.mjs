// Genera datos.js a partir de los CSV de PokéAPI + listas de exclusivos contrastadas con Serebii.
// Uso: node tools/generar-datos.mjs
import fs from 'node:fs';
const B='https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/';
const csv=async f=>{const t=(await(await fetch(B+f+'.csv')).text()).trim().split(/\r?\n/);const h=t[0].split(',');return t.slice(1).map(l=>{const v=l.split(',');return Object.fromEntries(h.map((k,i)=>[k,v[i]]))})};
const [enc,dexRows,spRows,pkRows,nameRows,typeRows,pastRows]=await Promise.all(['encounters','pokemon_dex_numbers','pokemon_species','pokemon','pokemon_species_names','pokemon_types','pokemon_types_past'].map(csv));

const S={},byName={},kids={};
for(const s of spRows){S[s.id]=s;byName[s.identifier]=+s.id;if(s.evolves_from_species_id)(kids[s.evolves_from_species_id]??=[]).push(+s.id)}
const P=Object.fromEntries(pkRows.map(p=>[p.id,p]));
const dex={};for(const d of dexRows)(dex[d.pokedex_id]??=[]).push([+d.pokedex_number,+d.species_id]);
for(const k in dex)dex[k]=dex[k].sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const wild={};for(const e of enc)(wild[e.version_id]??=new Set).add(+P[e.pokemon_id].species_id);
const ids=s=>(s||'').split(/\s+/).filter(Boolean).map(n=>{if(!byName[n])throw Error('Nombre desconocido: '+n);return byName[n]});
const myth=i=>S[i].is_mythical==='1';

// Familia completa (preevoluciones + evoluciones) hasta la generación g
const family=(i,g)=>{const out=new Set;const down=x=>{if(+S[x].generation_id<=g)out.add(x);(kids[x]||[]).forEach(down)};
  let r=i;while(S[r].evolves_from_species_id)r=+S[r].evolves_from_species_id;
  if(g===1)r=i;down(r);return out};

const TRIOBIRDS='articuno zapdos moltres';
// "no": especies que NO se consiguen en esa versión.
const oldJohto='bulbasaur ivysaur venusaur charmander charmeleon charizard squirtle wartortle blastoise omanyte omastar kabuto kabutops articuno zapdos moltres mewtwo';
const pair=(a,b)=>[{only:a,no:b},{only:b,no:a}];
const EX={
 rb:pair('ekans arbok oddish gloom vileplume mankey primeape growlithe arcanine scyther electabuzz','sandshrew sandslash vulpix ninetales meowth persian bellsprout weepinbell victreebel magmar pinsir'),
 gs:pair('mankey primeape growlithe arcanine spinarak ariados gligar teddiursa ursaring mantine','vulpix ninetales meowth persian ledyba ledian delibird skarmory phanpy donphan'),
 rs:pair('seedot nuzleaf shiftry mawile zangoose solrock groudon','lotad lombre ludicolo sableye seviper lunatone kyogre'),
 fl:pair('ekans arbok oddish gloom vileplume bellossom psyduck golduck growlithe arcanine shellder cloyster electabuzz elekid scyther scizor wooper quagsire murkrow qwilfish delibird skarmory','sandshrew sandslash vulpix ninetales bellsprout weepinbell victreebel slowpoke slowbro slowking staryu starmie magmar magby pinsir azurill marill azumarill misdreavus sneasel remoraid octillery mantine'),
 dp:pair('seel dewgong scyther murkrow scizor larvitar pupitar tyranitar poochyena mightyena aron lairon aggron kecleon cranidos rampardos honchkrow stunky skuntank dialga','slowpoke slowbro pinsir slowking misdreavus houndour houndoom stantler spheal sealeo walrein bagon shelgon salamence shieldon bastiodon mismagius glameow purugly palkia'),
 hs:pair('mankey primeape growlithe arcanine spinarak ariados gligar mantine phanpy donphan sableye baltoy claydol latias kyogre mantyke gliscor','vulpix ninetales meowth persian ledyba ledian teddiursa ursaring delibird skarmory mawile gulpin swalot latios groudon'),
 bw:pair('weedle kakuna beedrill murkrow houndour houndoom shroomish breloom plusle volbeat honchkrow gothita gothorita gothitelle vullaby mandibuzz tornadus reshiram','caterpie metapod butterfree paras parasect misdreavus poochyena mightyena minun illumise mismagius solosis duosion reuniclus rufflet braviary thundurus zekrom'),
 b2:pair('weedle kakuna beedrill magmar spinarak ariados sudowoodo heracross magby plusle volbeat spoink grumpig registeel latios buneary lopunny stunky skuntank bonsly gible gabite garchomp magmortar gothita gothorita gothitelle vullaby mandibuzz zekrom','caterpie metapod butterfree mr-mime electabuzz pinsir ledyba ledian elekid skitty delcatty minun illumise numel camerupt regice latias glameow purugly mime-jr electivire solosis duosion reuniclus rufflet braviary reshiram'),
 xy:pair('staryu starmie pinsir houndour houndoom poochyena mightyena aron lairon aggron sawk swirlix slurpuff clauncher clawitzer xerneas','shellder cloyster heracross larvitar pupitar tyranitar electrike manectric purrloin liepard throh spritzee aromatisse skrelp dragalge yveltal'),
 or:pair('kabuto kabutops ho-oh seedot nuzleaf shiftry mawile zangoose solrock groudon shieldon bastiodon palkia throh archen archeops tornadus reshiram skrelp dragalge','omanyte omastar lugia lotad lombre ludicolo sableye seviper lunatone kyogre cranidos rampardos dialga sawk tirtouga carracosta thundurus zekrom clauncher clawitzer'),
 sm:pair('vulpix ninetales cranidos rampardos tirtouga carracosta cottonee whimsicott rufflet braviary passimian turtonator solgaleo buzzwole kartana','sandshrew sandslash shieldon bastiodon archen archeops petilil lilligant vullaby mandibuzz oranguru drampa lunala pheromosa celesteela'),
 us:pair('vulpix ninetales omanyte omastar houndour houndoom raikou ho-oh anorith armaldo latios groudon cranidos rampardos dialga heatran cottonee whimsicott tirtouga carracosta golett golurk rufflet braviary tornadus reshiram clauncher clawitzer tyrunt tyrantrum xerneas turtonator passimian solgaleo buzzwole kartana blacephalon','sandshrew sandslash kabuto kabutops entei lugia electrike manectric baltoy claydol lileep cradily latias kyogre shieldon bastiodon palkia regigigas petilil lilligant archen archeops vullaby mandibuzz thundurus zekrom skrelp dragalge amaura aurorus yveltal oranguru drampa lunala pheromosa celesteela stakataka'),
 lg:pair('sandshrew sandslash oddish gloom vileplume mankey primeape growlithe arcanine grimer muk scyther','ekans arbok vulpix ninetales meowth persian bellsprout weepinbell victreebel koffing weezing pinsir'),
 ss:pair('pinsir omanyte omastar ho-oh seedot nuzleaf shiftry mawile solrock bagon shelgon salamence latios groudon dialga farfetchd sirfetchd darumaka darmanitan scraggy scrafty gothita gothorita gothitelle rufflet braviary deino zweilous hydreigon tornadus reshiram swirlix slurpuff clauncher clawitzer xerneas passimian turtonator jangmo-o hakamo-o kommo-o solgaleo flapple stonjourner zacian','ponyta rapidash kabuto kabutops heracross corsola larvitar pupitar tyranitar lugia lotad lombre ludicolo sableye lunatone latias kyogre gible gabite garchomp croagunk toxicroak palkia solosis duosion reuniclus vullaby mandibuzz thundurus zekrom spritzee aromatisse skrelp dragalge goomy sliggoo goodra yveltal oranguru drampa lunala appletun cursola eiscue zamazenta'),
 bd:pair('caterpie metapod butterfree ekans arbok growlithe arcanine seel dewgong scyther electabuzz murkrow gligar scizor elekid raikou entei suicune larvitar pupitar tyranitar ho-oh seedot nuzleaf shiftry mawile zangoose solrock kecleon cranidos rampardos honchkrow stunky skuntank electivire gliscor dialga','weedle kakuna beedrill sandshrew sandslash vulpix ninetales slowpoke slowbro magmar pinsir '+TRIOBIRDS+' slowking misdreavus teddiursa ursaring stantler magby lugia lotad lombre ludicolo sableye seviper lunatone bagon shelgon salamence shieldon bastiodon mismagius glameow purugly magmortar palkia'),
 sv:pair('vulpix ninetales gligar larvitar pupitar tyranitar cranidos rampardos drifloon drifblim stunky skuntank gliscor deino zweilous hydreigon skrelp dragalge oranguru cramorant stonjourner armarouge great-tusk scream-tail brute-bonnet flutter-mane slither-wing sandy-shocks roaring-moon koraidon walking-wake gouging-fire raging-bolt','sandshrew sandslash aipom misdreavus gulpin swalot bagon shelgon salamence shieldon bastiodon ambipom mismagius clauncher clawitzer passimian morpeko dreepy drakloak dragapult eiscue ceruledge iron-treads iron-bundle iron-hands iron-jugulis iron-moth iron-thorns iron-valiant miraidon iron-leaves iron-boulder iron-crown'),
};
const no=(k,i,extra='')=>EX[k][i].no+' '+extra;
const V='versions/generation-';
// k: clave, n: nombre, g: generación, c: color, m: mascota, d: pokédex regional, v: versión PokéAPI, s: carpeta de sprites
const G=[
 ['rojo','Rojo',1,'#d6322c','charizard',[2],1,V+'i/red-blue/transparent',no('rb',0),'azul'],
 ['azul','Azul',1,'#2f63c9','blastoise',[2],2,V+'i/red-blue/transparent',no('rb',1),'rojo'],
 ['amarillo','Amarillo',1,'#e0b400','pikachu',[2],3,V+'i/yellow/transparent','raichu weedle kakuna beedrill ekans arbok meowth persian koffing weezing jynx electabuzz magmar'],
 ['oro','Oro',2,'#c0952b','ho-oh',[3],4,V+'ii/gold/transparent',no('gs',0,oldJohto),'plata'],
 ['plata','Plata',2,'#7f8c9b','lugia',[3],5,V+'ii/silver/transparent',no('gs',1,oldJohto),'oro'],
 ['cristal','Cristal',2,'#2f9fc4','suicune',[3],6,V+'ii/crystal/transparent',oldJohto+' vulpix ninetales mankey primeape mareep flaaffy ampharos girafarig remoraid octillery'],
 ['rubi','Rubí',3,'#b3202c','groudon',[4],7,V+'iii/ruby-sapphire',no('rs',0),'zafiro'],
 ['zafiro','Zafiro',3,'#2350a8','kyogre',[4],8,V+'iii/ruby-sapphire',no('rs',1),'rubi'],
 ['esmeralda','Esmeralda',3,'#1f9a5f','rayquaza',[4],9,V+'iii/emerald','surskit masquerain meditite medicham roselia zangoose lunatone'],
 ['rojo-fuego','Rojo Fuego',3,'#e2572b','charizard',[2],10,V+'iii/firered-leafgreen',no('fl',0,'espeon umbreon'),'verde-hoja'],
 ['verde-hoja','Verde Hoja',3,'#4d9f3a','venusaur',[2],11,V+'iii/firered-leafgreen',no('fl',1,'espeon umbreon'),'rojo-fuego'],
 ['diamante','Diamante',4,'#4a7fb8','dialga',[5],12,V+'iv/diamond-pearl',no('dp',0),'perla'],
 ['perla','Perla',4,'#b96a93','palkia',[5],13,V+'iv/diamond-pearl',no('dp',1),'diamante'],
 ['platino','Platino',4,'#6d6a75','giratina',[6],14,V+'iv/platinum','murkrow misdreavus mismagius honchkrow glameow purugly stunky skuntank'],
 ['oro-heartgold','Oro HeartGold',4,'#bf8a1c','ho-oh',[7],15,V+'iv/heartgold-soulsilver',no('hs',0),'plata-soulsilver'],
 ['plata-soulsilver','Plata SoulSilver',4,'#75879d','lugia',[7],16,V+'iv/heartgold-soulsilver',no('hs',1),'oro-heartgold'],
 ['negro','Negro',5,'#3a3d44','reshiram',[8],17,V+'v/black-white',no('bw',0),'blanco'],
 ['blanco','Blanco',5,'#8b8f96','zekrom',[8],18,V+'v/black-white',no('bw',1),'negro'],
 ['negro-2','Negro 2',5,'#2b3f57','kyurem-black',[9],21,V+'v/black-white',no('b2',0,'tornadus thundurus landorus'),'blanco-2'],
 ['blanco-2','Blanco 2',5,'#a4636a','kyurem-white',[9],22,V+'v/black-white',no('b2',1,'tornadus thundurus landorus'),'negro-2'],
 ['x','X',6,'#2468b0','xerneas',[12,13,14],23,V+'vi/x-y',no('xy',0),'y'],
 ['y','Y',6,'#c02f3f','yveltal',[12,13,14],24,V+'vi/x-y',no('xy',1),'x'],
 ['rubi-omega','Rubí Omega',6,'#a81f22','groudon-primal',[15],25,V+'vi/x-y',no('or',0),'zafiro-alfa'],
 ['zafiro-alfa','Zafiro Alfa',6,'#1c4f9e','kyogre-primal',[15],26,V+'vi/x-y',no('or',1),'rubi-omega'],
 ['sol','Sol',7,'#e3801f','solgaleo',[16],27,'',no('sm',0),'luna'],
 ['luna','Luna',7,'#5b4aa8','lunala',[16],28,'',no('sm',1),'sol'],
 ['ultrasol','Ultrasol',7,'#d85a1c','necrozma-dusk',[21],29,'',no('us',0),'ultraluna'],
 ['ultraluna','Ultraluna',7,'#4555b5','necrozma-dawn',[21],30,'',no('us',1),'ultrasol'],
 ['lets-go-pikachu',"Let's Go, Pikachu!",7,'#dba400','pikachu',[26],31,'',no('lg',0),'lets-go-eevee'],
 ['lets-go-eevee',"Let's Go, Eevee!",7,'#a8713a','eevee',[26],32,'',no('lg',1),'lets-go-pikachu'],
 ['espada','Espada',8,'#1d8fc0','zacian',[27],36,'',no('ss',0),'escudo'],
 ['escudo','Escudo',8,'#b8274f','zamazenta',[27],51,'',no('ss',1),'espada'],
 ['diamante-brillante','Diamante Brillante',8,'#3d8fc9','dialga',[5],37,'',no('bd',0),'perla-reluciente'],
 ['perla-reluciente','Perla Reluciente',8,'#cc6f9d','palkia',[5],38,'',no('bd',1),'diamante-brillante'],
 ['arceus','Leyendas: Arceus',8,'#5b7a68','arceus',[30],39,'',''],
 ['escarlata','Escarlata',9,'#d0341f','koraidon',[31],41,'',no('sv',0),'purpura'],
 ['purpura','Púrpura',9,'#7a3aa6','miraidon',[31],42,'',no('sv',1),'escarlata'],
 ['za','Leyendas: Z-A',9,'#2c8c5a','zygarde-complete',[34],47,'',''],
];
// Singulares que sí se capturan dentro del propio juego (sin evento)
const MYTH_OK={'rubi-omega':'deoxys','zafiro-alfa':'deoxys',arceus:'phione manaphy darkrai shaymin arceus',espada:'keldeo',escudo:'keldeo',escarlata:'meloetta',purpura:'meloetta'};
// Aparecen en los datos, pero solo con un evento antiguo o porque aquí no pueden evolucionar
const EVENTO={esmeralda:'lugia ho-oh','rojo-fuego':'lugia ho-oh','verde-hoja':'lugia ho-oh','oro-heartgold':'dialga palkia giratina magnezone probopass leafeon glaceon','plata-soulsilver':'dialga palkia giratina magnezone probopass leafeon glaceon',negro:'zorua zoroark',blanco:'zorua zoroark',escarlata:'walking-wake',purpura:'iron-leaves'};
const DLC={espada:[28,29],escudo:[28,29],escarlata:[32,33],purpura:[32,33],za:[35]};
const UB='nihilego buzzwole pheromosa xurkitree celesteela kartana guzzlord stakataka blacephalon';

const form={alola:{},galar:{},hisui:{},paldea:{}};
for(const p of pkRows){const m=p.identifier.match(/-(alola|galar|hisui|paldea)(-standard|-combat-breed)?$/);if(m&&!p.identifier.includes('totem'))form[m[1]][p.species_id]=+p.id}
const regionOf=k=>({sol:'alola',luna:'alola',ultrasol:'alola',ultraluna:'alola',espada:'galar',escudo:'galar',arceus:'hisui',escarlata:'paldea',purpura:'paldea'})[k];
const pkId=n=>+(pkRows.find(p=>p.identifier===n)?.id??byName[n]??(()=>{throw Error(n)})());

const used=new Set,games=[];
for(const [k,n,g,c,m,d,v,s,noStr,p] of G){
  const not=new Set(ids(noStr+' '+(EVENTO[k]||''))),ok=new Set(ids(MYTH_OK[k]));
  const all=[...new Set(d.flatMap(x=>dex[x]))];
  const reg=all.filter(i=>!not.has(i)&&(!myth(i)||ok.has(i)));
  let ext=new Set,el='';
  if(DLC[k]){el='Incluir los del DLC';DLC[k].flatMap(x=>dex[x]).forEach(i=>ext.add(i));ok.forEach(i=>ext.add(i));
    if(g===8){for(const i of [...wild[36],...wild[51]])if(S[i].is_legendary==='1')ext.add(i);ids(UB+' cosmog cosmoem solgaleo lunala').forEach(i=>ext.add(i))}
    // En el Hiperespacio de Z-A los singulares forman parte del propio DLC
    if(k==='za')dex[35].filter(myth).forEach(i=>ok.add(i));
  }else if(g===8&&k!=='arceus'){el='Incluir los de fuera de la Pokédex regional';spRows.filter(x=>+x.generation_id<=4).forEach(x=>ext.add(+x.id))}
  else if(g>=3&&!k.startsWith('lets')&&k!=='arceus'){el='Incluir los de fuera de la Pokédex regional';for(const i of [...wild[v],...ok])family(i,g).forEach(x=>ext.add(x))}
  const R=new Set(all);
  ext=[...ext].filter(i=>!R.has(i)&&!not.has(i)&&(!myth(i)||ok.has(i))).sort((a,b)=>a-b);
  const f=form[regionOf(k)]||{};const e=i=>f[i]||i;
  const missing=[...new Set([...all.filter(i=>!reg.includes(i))])];
  const o={k,n,g,c,m:pkId(m),s,p:p||'',r:reg.map(e),x:ext.map(e),xl:ext.length?el:'',no:missing.map(e)};
  [...o.r,...o.x,...o.no].forEach(i=>used.add(i));games.push(o);
  console.log(k.padEnd(20),'regional',String(o.r.length).padStart(3),'extra',String(o.x.length).padStart(3),'no',o.no.length);
}
const nm={};for(const r of nameRows){if(r.local_language_id==='7')nm[r.pokemon_species_id]=r.name;else if(r.local_language_id==='9')nm[r.pokemon_species_id]??=r.name}
const T={};for(const r of typeRows)(T[r.pokemon_id]??=[]).push(+r.type_id);
const past={};for(const r of pastRows)((past[r.pokemon_id]??={})[r.generation_id]??=[]).push(+r.type_id);
const suf={alola:'de Alola',galar:'de Galar',hisui:'de Hisui',paldea:'de Paldea'};
const mons={};
for(const i of [...used].sort((a,b)=>a-b)){const sp=+P[i].species_id;const r=Object.keys(form).find(q=>form[q][sp]===i);
  mons[i]={s:sp,n:nm[sp],t:T[i]};if(r)mons[i].f=suf[r];if(past[i])mons[i].h=past[i]}
fs.writeFileSync('datos.js','// Generado por tools/generar-datos.mjs\nwindow.DATOS='+JSON.stringify({games,mons})+';\n');
