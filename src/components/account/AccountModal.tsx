import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Modal } from '../shared/Modal'
import { AuthGate } from './AuthGate'
import { ProfileTab } from './ProfileTab'
import { DeliveryTab } from './DeliveryTab'
import { OrdersTab } from './OrdersTab'
import { LibraryTab } from './LibraryTab'
import { useAuthStore } from '../../stores/useAuthStore'
import { useCustomerStore } from '../../stores/useCustomerStore'
import type { AccountModalTab } from '../../types/Customer.types'

interface AccountModalProps {
  isOpen: boolean
  onClose: () => void
}

const TAB_KEYS: { key: AccountModalTab; labelKey: string }[] = [
  { key: 'profile', labelKey: 'account.profile' },
  { key: 'delivery', labelKey: 'account.delivery' },
  { key: 'orders', labelKey: 'account.myOrders' },
  { key: 'library', labelKey: 'account.myLibrary' },
]

export function AccountModal({ isOpen, onClose }: AccountModalProps) {
  const { t } = useTranslation()
  const { user, isCustomer, logout } = useAuthStore()
  const { activeTab, setActiveTab, client } = useCustomerStore()
  const [showWelcome, setShowWelcome] = useState(false)

  // Initialize auth on mount if not already done
  const initialize = useAuthStore((s) => s.initialize)
  useEffect(() => {
    if (isOpen && !user) {
      initialize()
    }
  }, [isOpen, user, initialize])

  // Auto-dismiss welcome screen
  useEffect(() => {
    if (showWelcome) {
      const timer = setTimeout(() => setShowWelcome(false), 3000)
      return () => clearTimeout(timer)
    }
  }, [showWelcome])

  // Reset welcome when modal closes
  useEffect(() => {
    if (!isOpen) setShowWelcome(false)
  }, [isOpen])

  const isAuthenticated = user !== null && isCustomer

  function handleRegistered() {
    setShowWelcome(true)
  }

  async function handleLogout() {
    await logout()
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('account.title')} size="lg">
      <div className="max-h-[75vh] overflow-y-auto">
        {!isAuthenticated ? (
          <AuthGate onRegistered={handleRegistered} />
        ) : showWelcome ? (
          <div className="flex flex-col items-center gap-4 py-12">
            <div
              className="w-16 h-16 rounded-full border-2 border-[#1F1F1F] flex items-center justify-center"
              style={{ animation: 'scaleIn 0.5s ease-out' }}
            >
              <svg className="h-8 w-8 text-[#1F1F1F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
            </div>
            <div className="text-center">
              <p className="text-2xl font-serif font-light tracking-wide text-[#1F1F1F]">{t('auth.welcomeTitle')}</p>
              <p className="mt-2 font-serif text-sm text-[#8A8582]">
                {t('auth.welcomeSubtitle')}
              </p>
              <p className="mt-1 font-serif text-xs text-[#8A8582]/60">
                {t('auth.settingUp')}
              </p>
            </div>
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-[#1F1F1F]"
                  style={{ animation: `bounce 0.8s ease-in-out ${i * 0.15}s infinite` }}
                />
              ))}
            </div>
            <style>{`
              @keyframes scaleIn {
                0% { transform: scale(0); opacity: 0; }
                60% { transform: scale(1.1); }
                100% { transform: scale(1); opacity: 1; }
              }
            `}</style>
          </div>
        ) : (
          <>
            {/* Tab navigation */}
            <div className="flex border-b border-[#E5E2DC]">
              {TAB_KEYS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 py-3 text-[11px] font-sans tracking-[0.2em] uppercase transition-colors duration-300 ${
                    activeTab === tab.key
                      ? 'border-b-2 border-[#1F1F1F] text-[#1F1F1F]'
                      : 'text-[#8A8582] hover:text-[#1F1F1F]'
                  }`}
                >
                  {t(tab.labelKey)}
                </button>
              ))}
            </div>

            {/* Tab content */}
            {activeTab === 'profile' && <ProfileTab />}
            {activeTab === 'delivery' && <DeliveryTab />}
            {activeTab === 'orders' && <OrdersTab />}
            {activeTab === 'library' && client && (
              <div className="px-4 py-6">
                <LibraryTab clientId={client.id} />
              </div>
            )}

            {/* Footer */}
            <div className="border-t border-[#E5E2DC] px-4 py-4 flex items-center justify-between">
              <Link
                to="/account"
                onClick={onClose}
                className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#1F1F1F] transition-colors duration-300 hover:text-[#8A8582]"
              >
                {t('account.viewFullAccount')}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] transition-colors duration-300 hover:text-red-500"
              >
                {t('account.signOut')}
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  )
}
