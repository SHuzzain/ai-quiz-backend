export const queue = {
  add: async (name: string, payload: unknown) => {
    return { id: `${name}-${Date.now()}`, payload };
  }
};
