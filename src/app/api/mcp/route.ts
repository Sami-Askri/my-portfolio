// A small read-only MCP server over the site's own content.
//   claude mcp add --transport http sami-askri https://samiaskri.com/api/mcp
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { PROJECTS } from "@/content/site";
import {
  profile,
  projectDetail,
  searchProjects,
  services,
} from "@/lib/assistant/knowledge";

const json = (data: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data, null, 1) }],
});
const readOnly = { readOnlyHint: true, openWorldHint: false };

function createServer() {
  const s = new McpServer(
    { name: "sami-askri-portfolio", version: "1.0.0" },
    {
      instructions:
        "Facts about Sami Askri, a software and AI engineer: his projects, services, stack and contact details. Some results come with a caveat; keep it next to the number.",
    },
  );
  s.registerTool(
    "search_projects",
    {
      title: "Search projects",
      description:
        "List Sami Askri's projects, optionally only those that mention every word of a query, such as a technology or topic. Returns ids to use with get_project.",
      inputSchema: {
        query: z
          .string()
          .max(100)
          .optional()
          .describe('Words to look for, e.g. "Docker". Leave out to list all.'),
      },
      annotations: readOnly,
    },
    async ({ query }) => json(searchProjects(query)),
  );
  s.registerTool(
    "get_project",
    {
      title: "Get a project",
      description:
        "Full details of one project: what it does, how it works, technologies, and results with their caveats.",
      inputSchema: {
        id: z.enum(PROJECTS.map((p) => p.id) as [string, ...string[]]),
      },
      annotations: readOnly,
    },
    async ({ id }) => json(projectDetail(id)),
  );
  s.registerTool(
    "get_services",
    {
      title: "Get services",
      description:
        "What Sami Askri can build for a team, how a project with him runs, and common questions.",
      annotations: readOnly,
    },
    async () => json(services()),
  );
  s.registerTool(
    "get_profile",
    {
      title: "Get profile and contact",
      description:
        "Who Sami Askri is: current job, studies, technologies, and how to contact him.",
      annotations: readOnly,
    },
    async () => json(profile()),
  );
  return s;
}

// Stateless: every request gets its own server, so it runs fine on serverless.
export async function POST(req: Request) {
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await createServer().connect(transport);
  return transport.handleRequest(req);
}

const notAllowed = () =>
  Response.json(
    {
      jsonrpc: "2.0",
      error: {
        code: -32000,
        message: "This is an MCP server: connect to it with an MCP client.",
      },
      id: null,
    },
    { status: 405, headers: { Allow: "POST" } },
  );
export { notAllowed as DELETE, notAllowed as GET };
