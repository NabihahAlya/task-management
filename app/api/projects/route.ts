import { createProject } from "@/lib/services/project";
import { withUser } from "@/lib/services/session";
import { validateBody } from "@/lib/validation/auth";
import { projectSchema } from "@/lib/validation/project";

export const POST = (request: Request) =>
  withUser(async (user) => {
    const { data, response } = await validateBody(request, projectSchema);
    if (response) return response;

    await createProject(user, data);
    return Response.json({ message: "Project dibuat" }, { status: 201 });
  });
