function buildFeatureTree(features) {
  const nodeById = {};
  const roots = [];

  for (const feature of features) {
    nodeById[feature.id] = { ...feature, children: [] };
  }

  for (const feature of features) {
    const node = nodeById[feature.id];
    if (feature.parentId && nodeById[feature.parentId]) {
      nodeById[feature.parentId].children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

function collectFeatureIdsForRoot(features, rootId) {
  return features.filter((item) => item.rootId === rootId).map((item) => item.id);
}

module.exports = {
  buildFeatureTree,
  collectFeatureIdsForRoot
};
