const seed = [
  { id: "u1", name: "Alice", biography: "Student web", avatarUrl: "https://images.example/alice.png" },
  { id: "u2", name: "Malik", biography: "Mentor de curs", avatarUrl: "https://images.example/malik.png" }
];

export function createProfileRepository() {
  let profiles = structuredClone(seed);
  const calls = [];
  return {
    calls,
    async search(query) {
      if (query.sql !== "SELECT id, name, biography, avatar_url AS avatarUrl FROM profiles WHERE name LIKE ? ORDER BY name" || query.parameters?.length !== 1) throw new Error("Repository-ul acceptă numai interogarea parametrizată pentru profil");
      calls.push(structuredClone(query));
      const needle = query.parameters[0].slice(1, -1).toLowerCase();
      return structuredClone(profiles.filter((profile) => profile.name.toLowerCase().includes(needle)));
    },
    async findById(id) { return structuredClone(profiles.find((profile) => profile.id === id) ?? null); },
    async update(id, patch) { const profile = profiles.find((candidate) => candidate.id === id); if (!profile) return null; Object.assign(profile, { biography: String(patch.biography ?? profile.biography) }); return structuredClone(profile); },
    snapshot() { return structuredClone(profiles); }
  };
}
