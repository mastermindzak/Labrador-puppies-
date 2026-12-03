// Security specification verification cases matching security_spec.md
// Covers the Dirty Dozen adversarial payloads against firestore.rules.

export interface SecurityTestCase {
  id: string;
  description: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const dirtyDozenCases: SecurityTestCase[] = [
  { id: 'DD-01', description: 'Unauthenticated create on /puppies/p1', collectionPath: 'puppies/p1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 'DD-02', description: 'Non-admin update on /puppies/p1', collectionPath: 'puppies/p1', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 'DD-03', description: 'Genuine Available puppy without 15-digit microchip', collectionPath: 'puppies/p1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 'DD-04', description: 'Shadow field injection on /puppies/p1', collectionPath: 'puppies/p1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 'DD-05', description: 'Public list on /enquiries PII collection', collectionPath: 'enquiries', operation: 'list', expected: 'PERMISSION_DENIED' },
  { id: 'DD-06', description: 'Public enquiry create forcing status=replied', collectionPath: 'enquiries/e1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 'DD-07', description: 'Public enquiry create injecting adminNotes', collectionPath: 'enquiries/e1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 'DD-08', description: 'Public enquiry create with forged timestamp', collectionPath: 'enquiries/e1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 'DD-09', description: 'Public list of unpublished testimonials', collectionPath: 'testimonials', operation: 'list', expected: 'PERMISSION_DENIED' },
  { id: 'DD-10', description: 'Unverified email admin creating /gallery/g1', collectionPath: 'gallery/g1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 'DD-11', description: 'Oversized document ID poisoning on /enquiries', collectionPath: 'enquiries/' + 'a'.repeat(200), operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 'DD-12', description: 'Self-assigned privilege escalation on /admins', collectionPath: 'admins/attacker', operation: 'create', expected: 'PERMISSION_DENIED' },
];
