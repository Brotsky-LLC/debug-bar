import { GlobalRegistrator } from "@happy-dom/global-registrator";

GlobalRegistrator.register({ width: 1280, height: 1000 });
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
