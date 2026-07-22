import { Brand } from '@/components/m3/Brand';

const NotFound = () => (
  <div className="md-app grid min-h-screen place-items-center px-6">
    <div className="max-w-lg text-center">
      <div className="mb-8 flex justify-center">
        <Brand to="/" />
      </div>
      <p className="md-typescale-label-medium m-0" style={{ color: 'var(--md-sys-color-primary)' }}>
        404 · Route not found
      </p>
      <h1 className="md-typescale-display-small mt-3">This page is outside the knowledge base.</h1>
      <p className="md-typescale-body-large mt-4" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
        The route may have moved or never existed. Return to ForgeAgent and keep building.
      </p>
      <md-filled-button href="/" style={{ marginTop: '2rem' }}>
        <md-icon slot="icon">arrow_back</md-icon>
        Return home
      </md-filled-button>
    </div>
  </div>
);

export default NotFound;
