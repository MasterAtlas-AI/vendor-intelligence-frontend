// Friendly aliases over the generated OpenAPI types (regenerate with `npm run api:types`).
import type { components } from "./schema";

type S = components["schemas"];

export type CurrentUser = S["CurrentUser"];
export type TokenResponse = S["TokenResponse"];
export type UserRead = S["UserRead"];
export type RoleRead = S["RoleRead"];
export type PermissionRead = S["PermissionRead"];
export type ApiKeyRead = S["ApiKeyRead"];
export type ApiKeyCreated = S["ApiKeyCreated"];
export type ApiKeyCreate = S["ApiKeyCreate"];
export type AuditLogRead = S["AuditLogRead"];
export type JobRead = S["JobRead"];
export type JobAccepted = S["JobAccepted"];
export type TenantRead = S["TenantRead"];
export type TenantAdminRead = S["TenantAdminRead"];
export type TenantCreate = S["TenantCreate"];
export type TenantAdminUpdate = S["TenantAdminUpdate"];
export type UserStatus = S["UserStatus"];
export type JobStatus = S["JobStatus"];
export type TenantStatus = S["TenantStatus"];

// Phase 2: knowledge base, proposals, imports
export type VendorSummary = S["VendorSummary"];
export type VendorDetail = S["VendorDetail"];
export type VendorDocument = S["VendorDocument"];
export type VendorPage = S["VendorPage"];
export type TenantOverlayRead = S["TenantOverlayRead"];
export type TenantOverlayUpdate = S["TenantOverlayUpdate"];
export type AvlStatus = S["AvlStatus"];
export type EquipmentCategory = S["EquipmentCategoryRead"];
export type ServiceCategory = S["CategoryRead"];
export type CertificationType = S["CertificationTypeRead"];
export type Industry = S["IndustryRead"];
export type ProposalSummary = S["ProposalSummary"];
export type ProposalDetail = S["ProposalDetail"];
export type ProposalPage = S["ProposalPage"];
export type ProposalItemRead = S["ItemRead"];
export type ProposalStatus = S["ProposalStatus"];
export type UploadRead = S["UploadRead"];
export type SheetInfo = S["SheetInfo"];
export type ImportRequest = S["ImportRequest"];
export type ImportPreview = S["ImportPreview"];
export type ImportRowRead = S["ImportRowRead"];
export type ImportRowPage = S["ImportRowPage"];
export type ImportRowOutcome = S["ImportRowOutcome"];
export type PdfImportRequest = S["PdfImportRequest"];
export type PdfPreview = S["PdfPreview"];
export type PdfCandidate = S["PdfCandidate"];

// Phase 3: AI discovery
export type DiscoveryRequest = S["DiscoveryRequest"];
export type DiscoveryEstimate = S["DiscoveryEstimate"];
export type DiscoveryAccepted = S["DiscoveryAccepted"];
export type CapabilityRequest = S["CapabilityRequest"];
export type AiUsage = S["AiUsageRead"];
export type DedupScanRequest = S["DedupScanRequest"];
export type Region = NonNullable<DiscoveryRequest["regions"]>[number];

// Phase 4: search
export type SearchIntent = S["SearchIntent"];
export type SearchRequest = S["SearchRequest"];
export type SearchResponse = S["SearchResponse"];
export type SearchHit = S["SearchHit"];
export type MatchReason = S["MatchReason"];
export type SearchHistoryEntry = S["SearchHistoryRead"];
export type Suggestion = S["Suggestion"];

// Phase 4: projects and scorecards
export type ProjectRead = S["TenantProjectRead"];
export type ProjectMember = S["MemberRead"];
export type ProjectVendor = S["ProjectVendorRead"];
export type ScorecardTemplate = S["TemplateRead"];
export type Scorecard = S["ScorecardRead"];
export type VendorStage = ProjectVendor["stage"];

// Phase 4: assistant
export type ChatMessage = S["ChatMessage"];
export type ChatResponse = S["ChatResponse"];
export type CitedVendor = S["CitedVendor"];
export type ChatAction = S["ChatAction"];
export type WebSource = S["WebSource"];
export type WebVendor = S["WebVendor"];
export type ShortlistRow = S["ShortlistRow"];
export type DimensionScores = S["DimensionScores"];
export type AgentStep = S["AgentStep"];
export type HistoryMatch = S["HistoryMatch"];
export type DocumentMatch = S["DocumentMatch"];
export type CodeMatch = S["CodeMatch"];
export type PurchaseMatch = S["PurchaseMatch"];
export type ProjectSupplier = S["ProjectSupplier"];
export type Conversation = S["ConversationRead"];
export type ConversationDetail = S["ConversationDetail"];

// Phase 5: RFQs
export type Rfq = S["RfqRead"];
export type RfqVendor = S["RfqVendorRead"];

// Phase 5: reports
export type ReportRead = S["ReportRead"];
export type ReportRequest = S["ReportRequest"];

// Phase 5: analytics
export type PlatformAnalytics = S["PlatformAnalytics"];
export type OrganizationAnalytics = S["OrganizationAnalytics"];
export type Bar = S["Bar"];

// SOW review: the organization's own project history
export type Equipment = S["ProjectEquipmentRead"];
export type EquipmentPage = S["EquipmentPage"];
export type EquipmentSearch = S["EquipmentSearch"];
export type EquipmentWrite = S["EquipmentWrite"];
export type ProjectRef = S["ProjectRef"];
export type ProcurementRecord = S["ProcurementRead"];
export type ProcurementPage = S["ProcurementPage"];
export type ProcurementOrder = S["ProcurementOrder"];
export type ProcurementOrderPage = S["ProcurementOrderPage"];
export type ProcurementWrite = S["ProcurementWrite"];
export type KnowledgeNote = S["NoteRead"];
export type NoteWrite = S["NoteWrite"];
export type VendorHistory = S["VendorHistory"];
export type EquipmentAttribute = S["AttributeRead"];
export type AttributeWrite = S["AttributeWrite"];
export type MelUpload = S["MelUploadRead"];
export type MelUploadSummary = S["MelUploadSummary"];
export type MelSheet = S["MelSheet"];
export type MelRows = S["MelRows"];
export type MelRow = S["MelRowRead"];
export type MelDecisionResult = S["MelDecisionResult"];
export type SimilarRequest = S["SimilarRequest"];
export type SimilarResult = S["SimilarResult"];
export type SimilarMatch = S["SimilarMatch"];
export type Estimate = S["Estimate"];
export type SavedSearch = S["SavedSearchRead"];
export type CategoryNode = S["CategoryNode"];
export type HistoryAnalytics = S["HistoryAnalytics"];
export type AiControls = S["AiControls"];
export type Verification = Equipment["verification"];

// Phase 5: webhooks
export type WebhookEndpoint = S["EndpointRead"];
export type WebhookEndpointWithSecret = S["EndpointWithSecret"];
export type WebhookDelivery = S["DeliveryRead"];

export interface CursorPage<T> {
  items: T[];
  next_cursor: string | null;
  has_more: boolean;
}
