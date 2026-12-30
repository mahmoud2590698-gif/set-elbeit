// One public deadline for every visitor, independent of visits and storage.
// Cairo is UTC+02:00 on 18 January 2027.
export const previewEnd = Date.parse('2027-01-18T00:00:00+02:00');
export const previewOpen = () => Date.now() < previewEnd;
