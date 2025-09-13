import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const isTeamAdmin = async (userId: string, teamId: string) => {
  const member = await prisma.teamMember.findFirst({
    where: { teamId, userId, role: 'ADMIN' },
  });
  return !!member;
};

export const isProjectManager = async (userId: string, projectId: string) => {
  const mgr = await prisma.projectMember.findFirst({
    where: { projectId, userId, role: 'MANAGER' },
  });
  return !!mgr;
};

export const isTaskCreator = async (userId: string, taskId: string) => {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  return task?.createdById === userId;
};
