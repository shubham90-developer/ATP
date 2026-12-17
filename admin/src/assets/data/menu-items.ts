import { MenuItemType } from '@/types/menu'

export const MENU_ITEMS: MenuItemType[] = [
  // ENQUIRIES
  {
    key: 'enquiries-section',
    label: 'ENQUIRIES',
    isTitle: true,
  },
  {
    key: 'enquiries',
    label: 'Enquiries',
    icon: 'solar:inbox-bold-duotone',
    url: '/enquiries',
  },

  // HOME PAGE
  {
    key: 'home-page-section',
    label: 'HOME PAGE',
    isTitle: true,
  },
  {
    key: 'home-banner',
    label: 'Home Banner',
    icon: 'solar:gallery-wide-bold-duotone',
    url: '/home-banner',
  },
  {
    key: 'our-partners',
    label: 'Our Partners',
    icon: 'solar:hand-shake-bold-duotone',
    url: '/our-partners',
  },

  // ABOUT & COMPANY
  {
    key: 'company-section',
    label: 'ABOUT & COMPANY',
    isTitle: true,
  },
  {
    key: 'about-us',
    label: 'About Us',
    icon: 'solar:info-circle-bold-duotone',
    url: '/about-us',
  },

  // CONTENT
  {
    key: 'content-section',
    label: 'CONTENT',
    isTitle: true,
  },
  {
    key: 'faq',
    label: 'FAQs',
    icon: 'solar:question-circle-bold-duotone',
    url: '/faq',
  },

  // LEGAL
  {
    key: 'legal-section',
    label: 'LEGAL',
    isTitle: true,
  },
  {
    key: 'policies-terms',
    label: 'Policies & Terms',
    icon: 'solar:document-bold-duotone',
    url: '/P&T',
  },

  // SETTINGS
  {
    key: 'general-settings-section',
    label: 'SETTINGS',
    isTitle: true,
  },
  {
    key: 'settings',
    label: 'General Settings',
    icon: 'solar:settings-bold-duotone',
    url: '/settings',
  },
  {
    key: 'user-settings',
    label: 'User Settings',
    icon: 'solar:user-circle-bold-duotone',
    url: '/user-settings',
  },
]
