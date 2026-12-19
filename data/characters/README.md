# Character catalog v1

Engine-neutral authoring data, not player-visible state. IDs are stable and names are localized. Relationships are directed: parent_of points from parent to child; ancestor_of does not imply a known number of generations. All initial lore claims remain unverified pending primary-text citations. The mythic classification is a game design category, not a scholarly claim.

Social trust, fear, loyalty and memories belong in separate per-save runtime state, not this catalog. Never expose the entire authoring catalog to players automatically. Validate schema, unique IDs, existing endpoints, duplicate edges and ancestry cycles before loading. JSON Schema alone does not enforce graph integrity.
