import { defineSchema } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { tasks } from "./tables/tasks";

const schema = defineSchema({
    ...authTables,
    tasks,
});

export default schema;