'use strict';

function createRelationshipIndex(catalog) {
  const ids = new Set(catalog.characters.map(c => c.id));
  if (ids.size !== catalog.characters.length) throw new Error('Duplicate character ID');
  const edges = catalog.relationships.map(e => ({...e}));
  const keys = new Set();
  function requireId(id) {
    if (!ids.has(id)) throw new Error('Unknown character: ' + id);
  }
  for (const e of edges) {
    requireId(e.from); requireId(e.to);
    if (e.from === e.to) throw new Error('Self relationship');
    if (!['parent_of','ancestor_of','mentor_of'].includes(e.type)) throw new Error('Unknown relationship type');
    const key = JSON.stringify([e.from,e.to,e.type]);
    if (keys.has(key)) throw new Error('Duplicate relationship');
    keys.add(key);
  }
  const parents = id => { requireId(id); return edges.filter(e => e.to === id && e.type === 'parent_of').map(e => e.from); };
  const children = id => { requireId(id); return edges.filter(e => e.from === id && e.type === 'parent_of').map(e => e.to); };
  function ancestors(id) {
    requireId(id);
    const found = new Set(), active = new Set();
    function visit(node) {
      if (active.has(node)) throw new Error('Ancestry cycle');
      active.add(node);
      for (const e of edges) {
        if (e.to !== node || !['parent_of','ancestor_of'].includes(e.type)) continue;
        if (active.has(e.from)) throw new Error('Ancestry cycle');
        if (!found.has(e.from)) { found.add(e.from); visit(e.from); }
      }
      active.delete(node);
    }
    visit(id);
    return [...found];
  }
  for (const id of ids) ancestors(id);
  function relationship(from,to) {
    requireId(from); requireId(to);
    if (from === to) return ['self'];
    const result = [];
    if (parents(to).includes(from)) result.push('parent');
    else if (ancestors(to).includes(from)) result.push('ancestor');
    if (children(to).includes(from)) result.push('child');
    else if (ancestors(from).includes(to)) result.push('descendant');
    if (parents(from).some(p => parents(to).includes(p))) result.push('sibling');
    if (edges.some(e => e.from === from && e.to === to && e.type === 'mentor_of')) result.push('mentor');
    return result;
  }
  return Object.freeze({parents,children,ancestors,relationship});
}
module.exports = {createRelationshipIndex};
