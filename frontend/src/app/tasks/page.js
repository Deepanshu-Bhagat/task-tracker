import { PageContainer } from "@/components/page-container";
import { TaskBoard } from "@/components/tasks/task-board";

export const metadata = { title: "Tasks" };

export default function TasksPage() {
  return (
    <PageContainer>
      <TaskBoard />
    </PageContainer>
  );
}
