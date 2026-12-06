/* Merge this tab's edits into the latest browser-local study data. */
'use strict';
const POMLocalState = (() => {
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  const copy = value => value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
  function merge(base,local,remote) {
    if(same(base,local))return copy(remote);
    if(!object(local))return copy(local);
    const result=object(remote)?copy(remote):{};
    for(const key of new Set([...Object.keys(base||{}),...Object.keys(local)])) {
      if(['__proto__','constructor','prototype'].includes(key))continue;
      const value=merge(base?.[key],local[key],remote?.[key]);
      if(value===undefined)delete result[key];else result[key]=value;
    }
    return result;
  }
  function open(key) {
    let baseline={},available=true;
    function load() {
      try {const value=JSON.parse(localStorage.getItem(key)||'{}');return object(value)?value:{};}
      catch(_){available=false;return null;}
    }
    function read(){baseline=load()||{};return copy(baseline);}
    function sync(local){const latest=load();if(latest===null)return local;const value=merge(baseline,local,latest);baseline=copy(latest);return value;}
    function save(local,{replaceAll=false,replace=[]}={}) {
      const latest=load(),value=replaceAll?copy(local):merge(baseline,local,latest??baseline);
      for(const parts of replace){
        let target=value,source=local;
        for(const part of parts.slice(0,-1)){if(!object(target[part]))target[part]={};target=target[part];source=source?.[part];}
        const last=parts.at(-1);if(source?.[last]===undefined)delete target[last];else target[last]=copy(source[last]);
      }
      try {localStorage.setItem(key,JSON.stringify(value));available=true;baseline=copy(value);}
      catch(_){available=false;baseline=copy(latest??baseline);}
      return value;
    }
    return {read,sync,save,get available(){return available;}};
  }
  return {open};
})();
