/* === WEB AUDIO SYNTHESIZER === */
const sfx = (() => {
  let ctx = null;
  const play = (type) => {
    if (typeof s === 'undefined' || !s.sound) return;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime;
      osc.connect(gain); gain.connect(ctx.destination);
      if (type === 'click') {
        osc.type = 'sine'; osc.frequency.setValueAtTime(520, now); osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
        gain.gain.setValueAtTime(0.05, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.start(now); osc.stop(now + 0.05);
      } else if (type === 'cash') {
        osc.type = 'triangle'; osc.frequency.setValueAtTime(660, now); osc.frequency.setValueAtTime(880, now + 0.06);
        gain.gain.setValueAtTime(0.07, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now); osc.stop(now + 0.19);
      } else if (type === 'alert') {
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(190, now); osc.frequency.linearRampToValueAtTime(140, now + 0.22);
        gain.gain.setValueAtTime(0.06, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now); osc.stop(now + 0.25);
      }
    } catch {}
  };
  return { play };
})();

const sectors = ['Commerce','Services','Industrie','Technologie','Finance','Énergie','Transport','Santé'];
const companies = [
 ['Stand de restauration',240,0],['Laverie automatique',590,1],['Boulangerie',1200,0],['Boutique de vêtements',2200,0],['Restaurant',4100,0],['Garage automobile',7200,2],
 ['Atelier de réparation',10500,1],['Agence de communication',15000,1],['Salle de sport',23000,1],['Agence immobilière',34000,4],['Entreprise informatique',49000,3],['Supermarché',73000,0],
 ['Hôtel',110000,1],['Entreprise de transport',165000,6],['Studio d’animation',245000,3],['Société de jeux vidéo',370000,3],['Réseau de cliniques',560000,7],['Usine de batteries',850000,2],
 ['Entreprise énergétique',1300000,5],['Constructeur automobile',2100000,2],['Laboratoire pharmaceutique',3500000,7],['Compagnie aérienne',5600000,6],['Banque',9000000,4],['Entreprise d’intelligence artificielle',14500000,3,1],
 ['Opérateur de télécommunications',24000000,3],['Fabricant de semi-conducteurs',40000000,2],['Entreprise de robotique',65000000,2,2],['Groupe maritime',105000000,6],['Multinationale technologique',175000000,3],
 ['Groupe financier international',290000000,4],['Constructeur de réacteurs',480000000,5,5],['Entreprise aérospatiale',820000000,6,7],['Réseau orbital',1450000000,3,7],['Groupe de calcul quantique',2600000000,3,6]
];

