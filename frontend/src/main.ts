import { startSelectEnhancer } from './app/core/ui/select-enhancer';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .then(ref => startSelectEnhancer(ref))
  .catch((err) => console.error(err));
