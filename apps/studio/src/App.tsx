import { Routes, Route, Navigate } from 'react-router-dom'
import { IndexPage } from './prototypes/IndexPage'
import { HealthExplorer } from './prototypes/health-explorer/HealthExplorer'
import { PublicationAtlas } from './prototypes/publication-atlas/PublicationAtlas'
import { FundingRadar } from './prototypes/funding-radar/FundingRadar'
import { PolicyTracker } from './prototypes/policy-tracker/PolicyTracker'
import { PartnerMap } from './prototypes/partner-map/PartnerMap'
import { ClimateHealth } from './prototypes/climate-health/ClimateHealth'
import { SodhMap } from './prototypes/sodh-map/SodhMap'
import { PrototypeShell } from './prototypes/PrototypeShell'
import { PROTOTYPES } from './prototypes/manifests'
import { FindPage } from './find/FindPage'
import { FrictionPage } from './friction/FrictionPage'
import { ErrorBoundary } from './find/ErrorBoundary'

const LIVE_PROTOTYPES: Record<string, () => JSX.Element> = {
  'health-explorer': HealthExplorer,
  'publication-atlas': PublicationAtlas,
  'funding-radar': FundingRadar,
  'policy-tracker': PolicyTracker,
  'partner-map': PartnerMap,
  'climate-health': ClimateHealth,
  'sodh-map': SodhMap,
}

export default function App() {
  const shells = PROTOTYPES.filter((p) => !LIVE_PROTOTYPES[p.slug])
  return (
    <Routes>
      <Route path="/" element={<ErrorBoundary><FrictionPage /></ErrorBoundary>} />
      <Route path="/find" element={<ErrorBoundary><FindPage /></ErrorBoundary>} />
      <Route path="/friction" element={<Navigate to="/" replace />} />
      <Route path="/studio" element={<IndexPage />} />
      <Route path="/archi" element={<IndexPage />} />
      {PROTOTYPES.map((p) => {
        const Component = LIVE_PROTOTYPES[p.slug]
        return (
          <Route
            key={p.slug}
            path={`/archi/${p.slug}`}
            element={Component ? <Component /> : <PrototypeShell manifest={p} />}
          />
        )
      })}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
