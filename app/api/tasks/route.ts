import { readForm } from "@/lib/form";
import { withUser } from "@/lib/services/session";
import { createTask } from "@/lib/services/task";

export const POST = (request: Request) =>
  withUser(async (user) => {
    const { form, file } = await readForm(request, "attachment");
    await createTask(user, Object.fromEntries(form), file);
    return Response.json({ message: "Task dibuat" }, { status: 201 });
  });
