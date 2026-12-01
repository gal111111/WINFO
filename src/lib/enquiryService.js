export const enquiryServices = ['company-registration', 'compliance', 'bud', 'cross-border', 'science-park', 'unsure'];
const defaultService = 'unsure';

export function enquiryServiceFromSearch(search) {
  const values = new URLSearchParams(search).getAll('service');
  return values.length === 1 && enquiryServices.includes(values[0]) ? values[0] : defaultService;
}

export function enquiryServiceLabel(copy, service) {
  return copy.enquiryServices[enquiryServices.includes(service) ? service : defaultService];
}

export function contactEnquiryUrl(service, search = '') {
  const params = new URLSearchParams(search);
  if (enquiryServices.includes(service) && service !== defaultService) params.set('service', service);
  else params.delete('service');
  const query = params.toString();
  return `/contact/${query ? `?${query}` : ''}#contact-enquiry`;
}
