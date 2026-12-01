/* Registre des accroches : les modules s'y inscrivent au lieu d'empiler des enveloppes ou d'être appelés en dur par le noyau.
   - onChange(fn)  : fn(target) traite un champ de saisie ; renvoie true s'il l'a traité (sinon la saisie passe au suivant).
                     Le plus récent est interrogé en premier ; le traitement de base de handleChange vient en dernier.
   - onEnsure(fn)  : assainissement de s.v4 (appelé par ensureV4, dans l'ordre d'inscription)
   - onDay(fn)     : effet quotidien (appelé par step(), dans l'ordre d'inscription, une fois par jour simulé)
   - onWorth(fn)   : composante de la fortune (valeur numérique ; ajoutée dans l'ordre d'inscription) */
const uiOnly=new Set(), changeHandlers=[], ensureHooks=[], dayHooks=[], worthHooks=[];
function onChange(fn){changeHandlers.unshift(fn);}
function onEnsure(fn){ensureHooks.push(fn);}
function onDay(fn){dayHooks.push(fn);}
function onWorth(fn){worthHooks.push(fn);}
function runChange(target){for(const h of changeHandlers)if(h(target)===true)return true;return false;}
function runEnsure(){for(const h of ensureHooks)h();}
function runDay(){for(const h of dayHooks)h();}
function addWorth(total){for(const h of worthHooks)total+=h();return total;}
/* uiActions(...noms) : actions d'affichage seul (elles appellent render() elles-mêmes) — dispatch ne sauvegarde pas et ne refait pas le rendu ; autorisées aussi dans un onglet en lecture seule. */
function uiActions(...names){names.forEach(n=>uiOnly.add(n));}
