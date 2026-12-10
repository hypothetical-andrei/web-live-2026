export function createReportRepository() {
  const reports = new Map([["r1", { id: "r1", title: "Imagine defectă", status: "submitted" }]]);
  return {
    list: () => [...reports.values()].map((report) => ({ ...report })),
    findById: (id) => reports.has(id) ? { ...reports.get(id) } : null,
    resolve(id) {
      const updated = { ...reports.get(id), status: "resolved" };
      reports.set(id, updated);
      return { ...updated };
    }
  };
}
