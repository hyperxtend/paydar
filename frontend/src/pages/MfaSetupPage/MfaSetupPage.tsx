import { useState, type ReactNode } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Alert } from '@mui/material'
import { mfaApi } from '../../api/mfa'
import Spinner from '../../components/ui/Spinner'
import BackupCodesStep from './BackupCodesStep'
import ConfirmStep from './ConfirmStep'
import DisableMfa from './DisableMfa'
import DoneStep from './DoneStep'
import IntroStep from './IntroStep'
import ScanStep from './ScanStep'
import StepIndicator, { type EnrolStep } from './StepIndicator'

type Step = 'idle' | EnrolStep | 'done'

function Layout({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-[28px] sm:text-[34px] leading-tight font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

export default function MfaSetupPage() {
  const [step, setStep] = useState<Step>('idle')
  const [backupCodes, setBackupCodes] = useState<string[]>([])

  const { data: status, isPending } = useQuery({
    queryKey: ['mfa-status'],
    queryFn:  mfaApi.status,
  })

  const { data: enrolment, mutate: beginEnrol, isPending: enrolling } = useMutation({
    mutationFn: mfaApi.beginEnrol,
    onSuccess:  () => setStep('scan'),
  })

  // Wait for the status, or someone with MFA on briefly sees the "Set up MFA" screen
  if (isPending) return <Spinner className="h-64" />

  if (!status) {
    return (
      <Layout title="Two-Factor Authentication">
        <Alert severity="error">Couldn't load your MFA status. Please refresh and try again.</Alert>
      </Layout>
    )
  }

  if (step === 'done') {
    return <div className="max-w-lg"><DoneStep /></div>
  }

  // Enrolling turns MFA on before the backup codes have been saved, so that step stays visible
  if (status.mfaEnabled && step !== 'backup-codes') {
    return (
      <Layout title="Two-Factor Authentication" subtitle="Your account is protected with TOTP MFA.">
        <DisableMfa />
      </Layout>
    )
  }

  if (step === 'idle') {
    return (
      <Layout title="Two-Factor Authentication" subtitle="Add an extra layer of security to your account.">
        <IntroStep onStart={() => beginEnrol()} isPending={enrolling} />
      </Layout>
    )
  }

  return (
    <Layout title="Set up MFA">
      <StepIndicator current={step} />
      {step === 'scan' && enrolment && (
        <ScanStep qrCode={enrolment.qrCodeBase64} secret={enrolment.secret} onNext={() => setStep('confirm')} />
      )}
      {step === 'confirm' && (
        <ConfirmStep
          onBack={() => setStep('scan')}
          onConfirmed={(codes) => { setBackupCodes(codes); setStep('backup-codes') }}
        />
      )}
      {step === 'backup-codes' && <BackupCodesStep codes={backupCodes} onDone={() => setStep('done')} />}
    </Layout>
  )
}
