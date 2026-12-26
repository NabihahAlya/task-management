import { createTask } from "@/lib/services/task";
import { withUser } from "@/lib/services/session";

export const POST = (request: Request) =>
  withUser(async (user) => {
    const form = await request.formData();
    const file = form.get("attachment");
    await createTask(user, Object.fromEntries(form), file instanceof File && file.size > 0 ? file : undefined);
    return Response.json({ message: "Task dibuat" }, { status: 201 });
  });
