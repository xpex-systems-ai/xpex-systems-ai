// Only the flat object schemas advertised by the two public MCP servers.
export function validParams(method, params, tools) {
  if (!params || typeof params !== 'object' || Array.isArray(params)) return false;
  if (method !== 'tools/call') return true;
  if (typeof params.name !== 'string' || !params.name) return false;
  const schema = tools.find(tool => tool.name === params.name)?.inputSchema;
  if (!schema) return true; // preserve existing unknown-tool response
  const args = params.arguments === undefined ? {} : params.arguments;
  if (!args || typeof args !== 'object' || Array.isArray(args)) return false;
  for (const key of schema.required || []) {
    if (!Object.hasOwn(args,key)) return false;
  }
  return Object.entries(args).every(([key,value]) => {
    if (!Object.hasOwn(schema.properties,key)) return false;
    const rule = schema.properties[key];
    if (rule.type === 'integer') {
      return Number.isInteger(value) && value >= rule.minimum && value <= rule.maximum;
    }
    if (rule.type !== 'string' || typeof value !== 'string') return false;
    if (rule.maxLength === undefined) return true;
    if (value.length > 2 * rule.maxLength) return false;
    const n = Array.from(value).length;
    return n >= (rule.minLength ?? 0) && n <= rule.maxLength;
  });
}
