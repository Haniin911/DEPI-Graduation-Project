import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/js/bootstrap.bundle'
import { Provider } from "react-redux";
import Store from './app/store';
import { setupAxios } from './services/api';
import App from './app/App';
import './styles/theme.css';  
import 'bootstrap/dist/css/bootstrap.min.css';
setupAxios(Store);

const root = createRoot(document.getElementById('root') as HTMLElement);


root.render(
  <Provider store={Store}>
  <App />
  </Provider>
);