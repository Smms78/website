/**
 * Helper function to safely convert Mongoose _id to string
 */
export function toStringId(id: unknown): string {
  if (typeof id === 'string') {
    return id;
  }
  if (typeof id === 'object' && id !== null && 'toString' in id) {
    return id.toString();
  }
  return String(id);
}

