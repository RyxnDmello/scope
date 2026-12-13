import metadata from "./project/metadata";
import memberService from "./project/members";
import ask from "./project/ask";

const projectService = { ...metadata, ...memberService, ask };

export default projectService;
