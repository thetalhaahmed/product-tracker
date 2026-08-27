const { isWithinDays } = require("../utils/time");

function buildDashboard(features) {
  const nonArchived = features.filter((item) => !item.archived);
  const activeThisWeekFeatures = nonArchived.filter(
    (item) => isWithinDays(item.createdAt, 7) || isWithinDays(item.updatedAt, 7)
  );
  const activeThisMonthFeatures = nonArchived.filter(
    (item) => isWithinDays(item.createdAt, 30) || isWithinDays(item.updatedAt, 30)
  );

  const branchBuckets = {};
  for (const feature of nonArchived) {
    if (!branchBuckets[feature.rootId]) {
      branchBuckets[feature.rootId] = { total: 0, activeWeek: 0 };
    }
    branchBuckets[feature.rootId].total += 1;
    if (isWithinDays(feature.createdAt, 7) || isWithinDays(feature.updatedAt, 7)) {
      branchBuckets[feature.rootId].activeWeek += 1;
    }
  }

  const topLevelById = {};
  for (const feature of nonArchived) {
    if (feature.parentId === null) {
      topLevelById[feature.id] = feature.name;
    }
  }

  const hotBranches = Object.keys(branchBuckets)
    .map((rootId) => ({
      rootId,
      rootName: topLevelById[rootId] || "Unknown Root",
      activeCount: branchBuckets[rootId].activeWeek
    }))
    .sort((a, b) => b.activeCount - a.activeCount)
    .slice(0, 10);

  const branchSize = Object.keys(branchBuckets)
    .map((rootId) => ({
      rootId,
      rootName: topLevelById[rootId] || "Unknown Root",
      totalCount: branchBuckets[rootId].total
    }))
    .sort((a, b) => b.totalCount - a.totalCount);

  const recentActivity = nonArchived
    .slice()
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 10)
    .map((item) => ({
      id: item.id,
      name: item.name,
      status: item.status,
      priority: item.priority,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt
    }));

  return {
    totalFeatures: nonArchived.length,
    activeThisWeek: activeThisWeekFeatures.length,
    activeThisMonth: activeThisMonthFeatures.length,
    hotBranches,
    branchSize,
    recentActivity
  };
}

module.exports = {
  buildDashboard
};
