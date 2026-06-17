import { Task } from '../db/models/Task.js';

export const getTasksService = async ({
  page = 1,
  perPage = 3,
  sortBy = 'title',
  sortOrder = 'asc',
  priority,
  completed,
  minProgress,
  maxProgress,
  search,
}) => {
  const skip = (page - 1) * perPage;

  const tasksQuery = Task.find();
  if (search && search.trim()) {
    tasksQuery.where({
      title: { $regex: search, $options: 'i' },
    });
  }

  if (priority) {
    tasksQuery.where('priority').equals(priority);
  }

  if (completed !== undefined) {
    tasksQuery.where('completed').equals(completed);
  }
  if (minProgress) {
    tasksQuery.where('progress').gte(minProgress);
  }

  if (maxProgress) {
    tasksQuery.where('progress').lte(maxProgress);
  }
  const [totalCount, tasks] = await Promise.all([
    tasksQuery.clone().countDocuments(),
    tasksQuery
      .skip(skip)
      .limit(perPage)
      .sort({ [sortBy]: sortOrder }),
  ]);

  const totalPages = Math.ceil(totalCount / perPage);

  return { tasks, totalCount, totalPages };
};

export const getTaskServiceById = taskId => Task.findById(taskId);

export const addTaskService = body => Task.create(body);

export const deleteTaskService = taskId => Task.findByIdAndDelete(taskId);

export const updateTaskService = async (id, taskData, options) => {
  const result = await Task.findByIdAndUpdate(id, taskData, {
    returnDocument: 'after',
    includeResultMetadata: true,
    ...options,
  });

  if (!result.value) {
    return null;
  }

  return {
    data: result.value,
    isUpdated: result.lastErrorObject.updatedExisting,
  };
};
