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
  {
    key: 'services',
    label: 'Services',
    icon: 'solar:info-circle-bold-duotone',
    url: '/services',
  },
  {
    key: 'projects',
    label: 'Projects',
    icon: 'solar:info-circle-bold-duotone',
    url: '/projects',
  },
  {
    key: 'developers',
    label: 'Developers',
    icon: 'solar:info-circle-bold-duotone',
    url: '/developers',
  },
  {
    key: 'location',
    label: 'Location',
    icon: 'solar:info-circle-bold-duotone',
    url: '/location',
  },
  {
    key: 'why-atp',
    label: 'Why Atp',
    icon: 'solar:info-circle-bold-duotone',
    url: '/why-atp',
  },
  {
    key: 'blogs',
    label: 'Blogs',
    icon: 'solar:info-circle-bold-duotone',
    url: '/blogs',
  },
  {
    key: 'careers',
    label: 'Careers',
    icon: 'solar:info-circle-bold-duotone',
    url: '/careers',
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
