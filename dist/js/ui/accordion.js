// v56.25 (xxRome, Passport & Souvenirs rework): THE shared accordion
// handler. Native <details> elements do not group — opening one never
// closes another — so every accordion surface in the game (Guide Book
// sections, Passport country blocks and hub sub-sections, the Ability
// window's dropdowns) marks its members with data-acc="<group>" and
// this ONE delegated 'toggle' listener enforces the group: opening a
// member closes every other open member of the same group inside the
// sheet. Members without data-acc (bag filters, gear help, ...) are
// never touched. Group scoping is by the attribute value alone —
// Passport hubs use a per-country group ("pp-hub-<countryId>") so a
// hub only collapses its own country's hubs. Side-effect module:
// importing it from a UI module installs the listener exactly once.
if(typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('toggle',e=>{
    const el=e.target
    if(!el||!el.open||!el.dataset||!el.dataset.acc)return
    const scope=el.closest?el.closest('#sheet')||el.parentElement:null
    if(!scope||!scope.querySelectorAll)return
    scope.querySelectorAll('details[data-acc="'+el.dataset.acc+'"]').forEach(o=>{if(o!==el)o.open=false})
  },true)
}
export {}
