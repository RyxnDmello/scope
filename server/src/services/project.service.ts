import get from "./project/get.ts";
import ask from "./project/ask.ts";
import list from "./project/list.ts";
import patch from "./project/patch.ts";
import create from "./project/create.ts";
import upload from "./project/upload.ts";
import remove from "./project/remove.ts";
import listFiles from "./project/listFiles.ts";

const projectService = {
  ask,
  get,
  list,
  patch,
  remove,
  upload,
  create,
  listFiles,
};

export default projectService;
