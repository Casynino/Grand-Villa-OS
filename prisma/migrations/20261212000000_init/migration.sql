
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TYPE public."BillTo" AS ENUM (
    'GUEST',
    'COMPANY',
    'SPLIT',
    'GROUP'
);

CREATE TYPE public."BookingQrEventType" AS ENUM (
    'SCAN',
    'SEARCH',
    'SELECT',
    'ATTEMPT'
);

CREATE TYPE public."BookingRequestEventType" AS ENUM (
    'SUBMITTED',
    'STATUS_CHANGED',
    'CONTACTED',
    'NOTE',
    'ASSIGNED',
    'CUSTOMER_LINKED',
    'CONVERTED'
);

CREATE TYPE public."BookingRequestStatus" AS ENUM (
    'NEW',
    'REVIEWING',
    'CONTACTED',
    'CONFIRMED',
    'REJECTED',
    'CANCELLED',
    'CONVERTED'
);

CREATE TYPE public."CashCountStatus" AS ENUM (
    'OPEN',
    'ACCEPTED'
);

CREATE TYPE public."CashHandoverStatus" AS ENUM (
    'SUBMITTED',
    'ACCEPTED',
    'RETURNED',
    'REJECTED'
);

CREATE TYPE public."CorporateStatus" AS ENUM (
    'ACTIVE',
    'ON_HOLD',
    'INACTIVE'
);

CREATE TYPE public."DeliveryStatus" AS ENUM (
    'PENDING',
    'SENT',
    'DELIVERED',
    'FAILED'
);

CREATE TYPE public."DiningArea" AS ENUM (
    'INSIDE',
    'OUTSIDE'
);

CREATE TYPE public."DiningSessionStatus" AS ENUM (
    'ACTIVE',
    'AWAITING_PAYMENT',
    'PAID',
    'CLOSED',
    'CANCELLED'
);

CREATE TYPE public."ExpenseApprovalAction" AS ENUM (
    'SUBMITTED',
    'APPROVED',
    'REJECTED',
    'CORRECTION_REQUESTED',
    'RESUBMITTED',
    'VOIDED'
);

CREATE TYPE public."ExpenseStatus" AS ENUM (
    'RECORDED',
    'PENDING_APPROVAL',
    'APPROVED',
    'REJECTED',
    'CORRECTION_REQUESTED',
    'VOIDED'
);

CREATE TYPE public."GroupBilling" AS ENUM (
    'COMBINED',
    'SEPARATE'
);

CREATE TYPE public."GroupStatus" AS ENUM (
    'ACTIVE',
    'COMPLETED',
    'CANCELLED'
);

CREATE TYPE public."GroupType" AS ENUM (
    'COMPANY',
    'FAMILY',
    'ORGANIZATION',
    'OTHER',
    'GOVERNMENT',
    'EVENT'
);

CREATE TYPE public."HandoverNoteKind" AS ENUM (
    'SHIFT',
    'MANAGER',
    'GUEST',
    'MAINTENANCE'
);

CREATE TYPE public."InvoiceItemKind" AS ENUM (
    'ROOM',
    'CHARGE',
    'MEETING_ROOM',
    'OTHER'
);

CREATE TYPE public."InvoiceStatus" AS ENUM (
    'DRAFT',
    'ISSUED',
    'PARTIALLY_PAID',
    'PAID',
    'OVERDUE',
    'CANCELLED',
    'VOID'
);

CREATE TYPE public."LedgerEntryKind" AS ENUM (
    'TRANSFER',
    'OWNER_CONTRIBUTION',
    'OWNER_WITHDRAWAL',
    'OTHER_INCOME',
    'ADJUSTMENT_IN',
    'ADJUSTMENT_OUT'
);

CREATE TYPE public."LedgerEntryStatus" AS ENUM (
    'POSTED',
    'REVERSED'
);

CREATE TYPE public."MediaCategory" AS ENUM (
    'ROOMS',
    'EXTERIOR',
    'RECEPTION',
    'RESTAURANT',
    'BAR',
    'BREAKFAST',
    'MEETING_ROOM',
    'FACILITIES',
    'EXPERIENCE',
    'OTHER',
    'BATHROOMS'
);

CREATE TYPE public."MenuItemType" AS ENUM (
    'FOOD',
    'DRINK'
);

CREATE TYPE public."MobilePaymentStatus" AS ENUM (
    'PENDING',
    'COMPLETED',
    'FAILED',
    'EXPIRED',
    'CANCELLED'
);

CREATE TYPE public."MoneyAccountKind" AS ENUM (
    'CASH',
    'BANK',
    'MOBILE_MONEY',
    'CARD',
    'PETTY_CASH',
    'OTHER'
);

CREATE TYPE public."OrderPaymentStatus" AS ENUM (
    'UNPAID',
    'PENDING_CONFIRMATION',
    'PARTIALLY_PAID',
    'PAID',
    'REFUNDED'
);

CREATE TYPE public."PaymentKind" AS ENUM (
    'PAYMENT',
    'REFUND'
);

CREATE TYPE public."PaymentStatus" AS ENUM (
    'POSTED',
    'REVERSED'
);

CREATE TYPE public."PromotionChannel" AS ENUM (
    'ALL',
    'WEBSITE',
    'STAFF'
);

CREATE TYPE public."PromotionScope" AS ENUM (
    'ALL',
    'ROOM_TYPES',
    'ROOMS'
);

CREATE TYPE public."PromotionType" AS ENUM (
    'PERCENT',
    'FIXED'
);

CREATE TYPE public."RequestPriority" AS ENUM (
    'LOW',
    'NORMAL',
    'HIGH',
    'URGENT'
);

CREATE TYPE public."RequestStatus" AS ENUM (
    'NEW',
    'ASSIGNED',
    'IN_PROGRESS',
    'COMPLETED',
    'CANCELLED'
);

CREATE TYPE public."RequestType" AS ENUM (
    'TOWELS',
    'CLEANING',
    'MAINTENANCE',
    'RESTAURANT',
    'TRANSPORT',
    'GENERAL',
    'OTHER',
    'COMPLAINT'
);

CREATE TYPE public."ReservationKind" AS ENUM (
    'STAY',
    'MEETING'
);

CREATE TYPE public."ReservationStatus" AS ENUM (
    'INQUIRY',
    'RESERVED',
    'CONFIRMED',
    'CHECKED_IN',
    'CHECKED_OUT',
    'CANCELLED',
    'NO_SHOW'
);

CREATE TYPE public."RestaurantLocationKind" AS ENUM (
    'TABLE',
    'COUNTER',
    'MAIN'
);

CREATE TYPE public."RestaurantOrderStatus" AS ENUM (
    'PENDING',
    'ACCEPTED',
    'PREPARING',
    'READY',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'COMPLETED',
    'CANCELLED',
    'COLLECTED'
);

CREATE TYPE public."RestaurantOrderType" AS ENUM (
    'DINE_IN',
    'TAKEAWAY',
    'ROOM_SERVICE',
    'PICKUP'
);

CREATE TYPE public."RestaurantSettlement" AS ENUM (
    'PAY_NOW',
    'ROOM',
    'UNPAID'
);

CREATE TYPE public."RevenueKind" AS ENUM (
    'RESTAURANT',
    'BAR',
    'OTHER',
    'ROOM_SERVICE',
    'TRANSPORT'
);

CREATE TYPE public."RoomBlockType" AS ENUM (
    'MAINTENANCE',
    'OUT_OF_SERVICE'
);

CREATE TYPE public."RoomCategory" AS ENUM (
    'GUEST_ROOM',
    'MEETING_ROOM'
);

CREATE TYPE public."RoomStatus" AS ENUM (
    'AVAILABLE',
    'RESERVED',
    'OCCUPIED',
    'DIRTY',
    'CLEANING',
    'READY',
    'MAINTENANCE',
    'OUT_OF_SERVICE'
);

CREATE TYPE public."ServiceCategory" AS ENUM (
    'DINING',
    'TRANSPORT',
    'CONVENIENCE',
    'BUSINESS',
    'OTHER'
);

CREATE TYPE public."ShiftDepartment" AS ENUM (
    'RECEPTION',
    'RESTAURANT'
);

CREATE TYPE public."TableReservationStatus" AS ENUM (
    'BOOKED',
    'CONFIRMED',
    'SEATED',
    'CANCELLED',
    'NO_SHOW'
);

CREATE TYPE public."TripStatus" AS ENUM (
    'REQUESTED',
    'CONFIRMED',
    'ASSIGNED',
    'EN_ROUTE',
    'PICKED_UP',
    'COMPLETED',
    'CANCELLED',
    'NO_SHOW'
);

CREATE TYPE public."TripType" AS ENUM (
    'AIRPORT_PICKUP',
    'AIRPORT_DROPOFF',
    'HOTEL_TRANSFER',
    'GUEST_TRANSPORT',
    'OTHER'
);

CREATE TYPE public."WithdrawalStatus" AS ENUM (
    'QUOTED',
    'CANCELLED',
    'SUBMITTING',
    'UNKNOWN',
    'PROCESSING',
    'AWAITING_APPROVAL',
    'IN_REVIEW',
    'COMPLETED',
    'FAILED',
    'REJECTED'
);

CREATE FUNCTION public.audit_logs_guard() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF coalesce(current_setting('hotel.audit_maintenance', true), '') = 'on' THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND NEW."userId" IS NULL AND OLD."userId" IS NOT NULL
     AND (NEW."id", NEW."actorLabel", NEW."actorType", NEW."actorRole", NEW."action", NEW."entityType", NEW."entityId", NEW."before", NEW."after", NEW."ipAddress", NEW."businessDate", NEW."createdAt")
         IS NOT DISTINCT FROM
         (OLD."id", OLD."actorLabel", OLD."actorType", OLD."actorRole", OLD."action", OLD."entityType", OLD."entityId", OLD."before", OLD."after", OLD."ipAddress", OLD."businessDate", OLD."createdAt") THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'The audit trail cannot be changed or deleted.' USING ERRCODE = 'insufficient_privilege';
END;
$$;

CREATE TABLE public.actual_shifts (
    id text NOT NULL,
    "businessDate" date NOT NULL,
    "userId" text NOT NULL,
    "scheduleId" text,
    "isReplacement" boolean DEFAULT false NOT NULL,
    "replacementReason" text,
    "startedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "endedAt" timestamp(3) without time zone,
    "closingNote" text,
    "closeReason" text,
    "closedById" text,
    department public."ShiftDepartment" DEFAULT 'RECEPTION'::public."ShiftDepartment" NOT NULL
);

CREATE TABLE public.amenities (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    icon text,
    "sortOrder" integer DEFAULT 0 NOT NULL
);

CREATE TABLE public.amenity_translations (
    id text NOT NULL,
    "parentId" text NOT NULL,
    locale text NOT NULL,
    name text,
    "updatedById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.asset_movements (
    id text NOT NULL,
    "assetId" text NOT NULL,
    kind text NOT NULL,
    "fromValue" text,
    "toValue" text,
    quantity integer,
    note text,
    "movedById" text,
    at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.assets (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    category text NOT NULL,
    location text,
    "departmentId" text,
    quantity integer DEFAULT 1 NOT NULL,
    "purchaseDate" date,
    "purchaseCost" integer,
    condition text DEFAULT 'GOOD'::text NOT NULL,
    status text DEFAULT 'IN_USE'::text NOT NULL,
    "supplierId" text,
    "serialNumber" text,
    "assignedTo" text,
    notes text,
    "createdById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.audit_logs (
    id text NOT NULL,
    "userId" text,
    "actorLabel" text,
    action text NOT NULL,
    "entityType" text NOT NULL,
    "entityId" text,
    before jsonb,
    after jsonb,
    "ipAddress" text,
    "businessDate" date NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "actorType" text,
    "actorRole" text
);

CREATE TABLE public.booking_groups (
    id text NOT NULL,
    reference text NOT NULL,
    name text NOT NULL,
    type public."GroupType" DEFAULT 'OTHER'::public."GroupType" NOT NULL,
    "corporateCustomerId" text,
    "contactGuestId" text NOT NULL,
    "sourceId" text NOT NULL,
    billing public."GroupBilling" DEFAULT 'COMBINED'::public."GroupBilling" NOT NULL,
    "paymentTermDays" integer,
    notes text,
    status public."GroupStatus" DEFAULT 'ACTIVE'::public."GroupStatus" NOT NULL,
    "arrivalDate" date NOT NULL,
    "departureDate" date NOT NULL,
    "createdById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    address text,
    "billingAddress" text,
    "billingEmail" text,
    "billingNotes" text,
    "finalInvoiceId" text,
    "finalizedAt" timestamp(3) without time zone,
    "finalizedById" text,
    "registrationNo" text,
    "taxId" text,
    vrn text
);

CREATE TABLE public.booking_qr_codes (
    id text NOT NULL,
    label text NOT NULL,
    placement text,
    token text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "generatedById" text,
    "regeneratedAt" timestamp(3) without time zone,
    "revokedAt" timestamp(3) without time zone,
    "scanCount" integer DEFAULT 0 NOT NULL,
    "lastScannedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.booking_qr_events (
    id text NOT NULL,
    "qrId" text NOT NULL,
    type public."BookingQrEventType" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.booking_request_events (
    id text NOT NULL,
    "requestId" text NOT NULL,
    type public."BookingRequestEventType" NOT NULL,
    "fromStatus" public."BookingRequestStatus",
    "toStatus" public."BookingRequestStatus",
    note text,
    "contactedAt" timestamp(3) without time zone,
    "actorId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.booking_requests (
    id text NOT NULL,
    reference text NOT NULL,
    "manageToken" text NOT NULL,
    status public."BookingRequestStatus" DEFAULT 'NEW'::public."BookingRequestStatus" NOT NULL,
    "sourceId" text NOT NULL,
    "guestId" text,
    "fullName" text NOT NULL,
    phone text NOT NULL,
    email text,
    nationality text,
    "checkInDate" date NOT NULL,
    "checkOutDate" date NOT NULL,
    "expectedArrivalTime" text,
    "roomTypeId" text NOT NULL,
    "requestedRoomId" text,
    "roomCount" integer DEFAULT 1 NOT NULL,
    adults integer DEFAULT 1 NOT NULL,
    children integer DEFAULT 0 NOT NULL,
    "specialRequests" text,
    notes text,
    "transportRequested" boolean DEFAULT false NOT NULL,
    "transportDetails" jsonb,
    "estimatedNet" integer,
    "assignedToId" text,
    "handledById" text,
    "handledAt" timestamp(3) without time zone,
    "reservationId" text,
    "rejectionReason" text,
    "holdExpiresAt" timestamp(3) without time zone,
    "ipAddress" text,
    "businessDate" date NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "companyName" text,
    "meetingEndAt" timestamp(3) without time zone,
    "meetingStartAt" timestamp(3) without time zone
);

CREATE TABLE public.booking_sources (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "isSystem" boolean DEFAULT false NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL
);

CREATE TABLE public.cash_counts (
    id text NOT NULL,
    "accountId" text NOT NULL,
    "businessDate" date NOT NULL,
    "countedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    expected integer NOT NULL,
    counted integer NOT NULL,
    difference integer NOT NULL,
    note text,
    status public."CashCountStatus" DEFAULT 'OPEN'::public."CashCountStatus" NOT NULL,
    "countedById" text NOT NULL,
    "reviewedById" text,
    "reviewedAt" timestamp(3) without time zone,
    "reviewNote" text
);

CREATE TABLE public.cash_handover_events (
    id text NOT NULL,
    "handoverId" text NOT NULL,
    kind text NOT NULL,
    "byId" text NOT NULL,
    note text,
    amount integer,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.cash_handovers (
    id text NOT NULL,
    number text NOT NULL,
    status public."CashHandoverStatus" DEFAULT 'SUBMITTED'::public."CashHandoverStatus" NOT NULL,
    department public."ShiftDepartment" NOT NULL,
    "submittedById" text NOT NULL,
    "shiftId" text,
    "accountId" text NOT NULL,
    "periodStart" timestamp(3) without time zone NOT NULL,
    "periodEnd" timestamp(3) without time zone NOT NULL,
    "businessDate" date NOT NULL,
    collected integer NOT NULL,
    "collectedCount" integer NOT NULL,
    refunds integer NOT NULL,
    expected integer NOT NULL,
    declared integer NOT NULL,
    "declaredNote" text,
    "submittedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    received integer,
    difference integer,
    "reviewedById" text,
    "reviewedAt" timestamp(3) without time zone,
    "reviewNote" text,
    "toAccountId" text,
    "ledgerEntryId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    CONSTRAINT cash_handovers_accepted_ok CHECK (((status <> 'ACCEPTED'::public."CashHandoverStatus") OR ((received IS NOT NULL) AND (difference IS NOT NULL) AND ("reviewedById" IS NOT NULL) AND ("reviewedAt" IS NOT NULL)))),
    CONSTRAINT cash_handovers_amounts_ok CHECK (((collected >= 0) AND ("collectedCount" >= 0) AND (refunds >= 0) AND (expected >= 0) AND (declared >= 0) AND ((received IS NULL) OR (received >= 0)))),
    CONSTRAINT cash_handovers_period_ok CHECK (("periodEnd" > "periodStart"))
);

CREATE TABLE public.contact_messages (
    id text NOT NULL,
    name text NOT NULL,
    email text,
    phone text,
    subject text,
    message text NOT NULL,
    "ipAddress" text,
    "handledAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.corporate_customers (
    id text NOT NULL,
    "companyName" text NOT NULL,
    "contactPerson" text,
    phone text,
    email text,
    address text,
    "taxId" text,
    vrn text,
    "creditLimit" integer,
    "paymentTermDays" integer DEFAULT 30 NOT NULL,
    "billingNotes" text,
    status public."CorporateStatus" DEFAULT 'ACTIVE'::public."CorporateStatus" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "billingAddress" text,
    "consolidateInvoices" boolean DEFAULT false NOT NULL,
    "defaultBillTo" public."BillTo" DEFAULT 'COMPANY'::public."BillTo" NOT NULL,
    "defaultCovers" text[] DEFAULT ARRAY[]::text[],
    "registrationNo" text,
    kind public."GroupType" DEFAULT 'COMPANY'::public."GroupType" NOT NULL
);

CREATE TABLE public.daily_lists (
    id text NOT NULL,
    kind text NOT NULL,
    "businessDate" date NOT NULL,
    "copyNo" integer NOT NULL,
    data jsonb NOT NULL,
    "generatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "generatedBy" text NOT NULL
);

CREATE TABLE public.daily_report_versions (
    id text NOT NULL,
    "dailyReportId" text NOT NULL,
    version integer NOT NULL,
    data jsonb NOT NULL,
    document jsonb,
    "summaryText" text NOT NULL,
    "generatedAt" timestamp(3) without time zone NOT NULL,
    "generatedBy" text NOT NULL,
    automatic boolean DEFAULT false NOT NULL,
    reason text,
    "replacedBy" text NOT NULL,
    "replacedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.daily_reports (
    id text NOT NULL,
    "businessDate" date NOT NULL,
    data jsonb NOT NULL,
    "summaryText" text NOT NULL,
    "generatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "generatedBy" text DEFAULT 'system'::text NOT NULL,
    automatic boolean DEFAULT false NOT NULL,
    document jsonb,
    reason text,
    version integer DEFAULT 1 NOT NULL,
    "shareToken" text
);

CREATE TABLE public.dining_seats (
    id text NOT NULL,
    "memberId" text NOT NULL,
    "tokenHash" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.dining_session_events (
    id text NOT NULL,
    "sessionId" text NOT NULL,
    kind text NOT NULL,
    note text,
    "byId" text,
    "byLabel" text,
    at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.dining_session_members (
    id text NOT NULL,
    "sessionId" text NOT NULL,
    "guestId" text NOT NULL,
    "primary" boolean DEFAULT false NOT NULL,
    "addedById" text,
    "addedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.dining_sessions (
    id text NOT NULL,
    number text NOT NULL,
    status public."DiningSessionStatus" DEFAULT 'ACTIVE'::public."DiningSessionStatus" NOT NULL,
    "locationId" text NOT NULL,
    "openAtId" text,
    "guestId" text NOT NULL,
    "guestCount" integer DEFAULT 1 NOT NULL,
    notes text,
    source text NOT NULL,
    "tableReservationId" text,
    "businessDate" date NOT NULL,
    "startedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "startedById" text,
    "billRequestedAt" timestamp(3) without time zone,
    "paidAt" timestamp(3) without time zone,
    "closedAt" timestamp(3) without time zone,
    "closedById" text,
    "closeNote" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "waiterId" text,
    CONSTRAINT dining_sessions_guest_count_check CHECK ((("guestCount" >= 1) AND ("guestCount" <= 60))),
    CONSTRAINT dining_sessions_open_at_check CHECK ((("openAtId" IS NULL) OR ("openAtId" = "locationId"))),
    CONSTRAINT dining_sessions_open_status_check CHECK ((("openAtId" IS NOT NULL) = (status = ANY (ARRAY['ACTIVE'::public."DiningSessionStatus", 'AWAITING_PAYMENT'::public."DiningSessionStatus", 'PAID'::public."DiningSessionStatus"]))))
);

CREATE TABLE public.expense_approvals (
    id text NOT NULL,
    "expenseId" text NOT NULL,
    action public."ExpenseApprovalAction" NOT NULL,
    note text,
    "actorId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.expense_categories (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    icon text
);

CREATE TABLE public.expense_items (
    id text NOT NULL,
    "categoryId" text NOT NULL,
    name text NOT NULL,
    frequency text DEFAULT 'OCCASIONAL'::text NOT NULL,
    "defaultPayee" text,
    "defaultAmount" integer,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "useCount" integer DEFAULT 0 NOT NULL,
    "lastUsedAt" timestamp(3) without time zone,
    "createdById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.expenses (
    id text NOT NULL,
    "categoryId" text NOT NULL,
    amount integer NOT NULL,
    "businessDate" date NOT NULL,
    "spentAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "paymentMethodId" text,
    description text NOT NULL,
    payee text,
    reference text,
    "receiptUrl" text,
    notes text,
    status public."ExpenseStatus" DEFAULT 'RECORDED'::public."ExpenseStatus" NOT NULL,
    "createdById" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "voidedAt" timestamp(3) without time zone,
    "voidReason" text,
    "receiptFileId" text,
    "accountId" text,
    "correctsId" text,
    number text,
    "itemId" text,
    CONSTRAINT expenses_amount_positive CHECK ((amount > 0))
);

CREATE TABLE public.guest_messages (
    id text NOT NULL,
    "guestId" text NOT NULL,
    "reservationId" text,
    type text NOT NULL,
    channel text NOT NULL,
    "to" text,
    body text NOT NULL,
    status text DEFAULT 'SENT'::text NOT NULL,
    error text,
    "sentById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "restaurantOrderId" text
);

CREATE TABLE public.guests (
    id text NOT NULL,
    "fullName" text NOT NULL,
    phone text,
    email text,
    "idType" text,
    "idNumber" text,
    nationality text,
    address text,
    notes text,
    "corporateCustomerId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    preferences text,
    "altPhone" text,
    "dateOfBirth" date,
    "marketingConsent" boolean DEFAULT false NOT NULL,
    "marketingConsentAt" timestamp(3) without time zone,
    "preferredChannel" text,
    reference text DEFAULT ('G-'::text || upper(substr(md5(((random())::text || (clock_timestamp())::text)), 1, 6))),
    tags text[] DEFAULT ARRAY[]::text[],
    vip boolean DEFAULT false NOT NULL,
    "deletedAt" timestamp(3) without time zone,
    "preferredLanguage" text,
    "suspendedAt" timestamp(3) without time zone
);

CREATE TABLE public.hotel_service_translations (
    id text NOT NULL,
    "parentId" text NOT NULL,
    locale text NOT NULL,
    name text,
    description text,
    "priceNote" text,
    "updatedById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.hotel_services (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    description text,
    category public."ServiceCategory" DEFAULT 'OTHER'::public."ServiceCategory" NOT NULL,
    icon text,
    "isActive" boolean DEFAULT true NOT NULL,
    "isPublic" boolean DEFAULT true NOT NULL,
    "isChargeable" boolean DEFAULT false NOT NULL,
    price integer,
    "priceNote" text,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.hotel_settings (
    id integer DEFAULT 1 NOT NULL,
    "hotelName" text DEFAULT 'The Grand Villa Hotel'::text NOT NULL,
    tagline text DEFAULT 'A quiet villa in the city'::text,
    "addressLine" text DEFAULT 'Makumbusho'::text,
    "postalAddress" text,
    city text DEFAULT 'Dar es Salaam'::text,
    country text DEFAULT 'Tanzania'::text,
    phone text,
    email text,
    website text,
    whatsapp text,
    "mapUrl" text,
    currency text DEFAULT 'TZS'::text NOT NULL,
    timezone text DEFAULT 'Africa/Dar_es_Salaam'::text NOT NULL,
    "businessDayStartMinutes" integer DEFAULT 240 NOT NULL,
    "standardCheckInMinutes" integer DEFAULT 840 NOT NULL,
    "checkoutMinutes" integer DEFAULT 660 NOT NULL,
    "lateArrivalMinutes" integer DEFAULT 960 NOT NULL,
    "defaultDiscountPerNight" integer DEFAULT 0 NOT NULL,
    "applyDiscountToWebsite" boolean DEFAULT false NOT NULL,
    "expenseApprovalThreshold" integer DEFAULT 200000 NOT NULL,
    "invoicePrefix" text DEFAULT 'GVH-INV-'::text NOT NULL,
    "invoiceNextNumber" integer DEFAULT 1 NOT NULL,
    "invoiceDefaultDueDays" integer DEFAULT 14 NOT NULL,
    "taxName" text,
    "taxRatePercent" numeric(5,2),
    "taxIncludedInRates" boolean DEFAULT true NOT NULL,
    "reportEnabled" boolean DEFAULT true NOT NULL,
    "reportRecipients" jsonb DEFAULT '[]'::jsonb NOT NULL,
    "publicBookingEnabled" boolean DEFAULT true NOT NULL,
    "maxAdvanceBookingDays" integer DEFAULT 365 NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "updatedById" text,
    "airportTransferPrice" integer,
    "barHours" text,
    "breakfastHours" text,
    "earlyDeparturePolicy" text DEFAULT 'CHARGE_USED_NIGHTS'::text NOT NULL,
    "lateCheckoutFee" integer DEFAULT 0 NOT NULL,
    "receptionHours" text DEFAULT '24 hours'::text,
    "restaurantHours" text,
    "wifiNetwork" text,
    "wifiPassword" text,
    "managerCanDiscount" boolean DEFAULT true NOT NULL,
    "manualDiscountMax" integer DEFAULT 0 NOT NULL,
    "receptionCanDiscount" boolean DEFAULT true NOT NULL,
    "bankAccountName" text,
    "bankAccountNumber" text,
    "bankBranch" text,
    "bankName" text,
    "bankSwift" text,
    "invoiceTerms" text,
    "mobileMoneyAccountName" text,
    "mobileMoneyName" text,
    "mobileMoneyNumber" text,
    "noShowPolicy" text DEFAULT 'RETAIN_PAYMENT'::text NOT NULL,
    "unpaidHoldHours" integer DEFAULT 24 NOT NULL,
    "arrivalReminderChannel" text DEFAULT 'MANUAL'::text NOT NULL,
    "arrivalReminderTemplate" text,
    "noShowAutoRelease" boolean DEFAULT false NOT NULL,
    "noShowCutoffMinutes" integer DEFAULT 60 NOT NULL,
    "roomDowngradePolicy" text DEFAULT 'CHOOSE'::text NOT NULL,
    "dateChangeExcessPolicy" text DEFAULT 'NO_REFUND'::text NOT NULL,
    "dateChangePayNow" boolean DEFAULT true NOT NULL,
    "roomServiceFee" integer DEFAULT 3000 NOT NULL,
    "facebookUrl" text,
    "instagramUrl" text,
    "thankYouMessage" text,
    "thankYouPromoText" text,
    "thankYouPromoTitle" text,
    "thankYouRebookText" text,
    "thankYouSignoff" text,
    "bookingMessageTemplate" text,
    "guestNotifications" jsonb DEFAULT '{}'::jsonb NOT NULL,
    "welcomeMessageTemplate" text,
    "orderPrepMinutes" integer,
    "publicOrderingEnabled" boolean DEFAULT true NOT NULL,
    "newOrderSound" text DEFAULT 'bell'::text NOT NULL,
    "orderSoundEverySeconds" integer DEFAULT 20 NOT NULL,
    "orderSoundMode" text DEFAULT 'REPEAT'::text NOT NULL,
    "orderSoundVolume" integer DEFAULT 80 NOT NULL,
    "orderSoundsEnabled" boolean DEFAULT true NOT NULL,
    "readyOrderSound" text DEFAULT 'chime'::text NOT NULL,
    "orderPaymentConfirm" boolean DEFAULT true NOT NULL,
    "purchaseApproverMustDiffer" boolean DEFAULT false NOT NULL,
    "shiftReportEnabled" boolean DEFAULT true NOT NULL,
    "onlinePayBooking" boolean DEFAULT true NOT NULL,
    "onlinePayEnabled" boolean DEFAULT true NOT NULL,
    "onlinePayInvoices" boolean DEFAULT true NOT NULL,
    "onlinePayMeeting" boolean DEFAULT true NOT NULL,
    "onlinePayRestaurant" boolean DEFAULT true NOT NULL,
    "onlinePayRoomService" boolean DEFAULT true NOT NULL,
    "onlinePayStayBill" boolean DEFAULT true NOT NULL,
    "onlinePayTransport" boolean DEFAULT true NOT NULL,
    "hotelQrEnabled" boolean DEFAULT true NOT NULL,
    "hotelQrPayAtHotel" boolean DEFAULT true NOT NULL,
    "tiktokUrl" text,
    "defaultLanguage" text DEFAULT 'en'::text NOT NULL,
    "enabledLanguages" text[] DEFAULT ARRAY['en'::text, 'zh-CN'::text],
    "roomReportEnabled" boolean DEFAULT true NOT NULL,
    "occupiedRoomService" text DEFAULT 'DAILY'::text NOT NULL,
    "breakfastDays" integer[] DEFAULT ARRAY[0, 1, 2, 3, 4, 5, 6],
    "breakfastEndMinutes" integer DEFAULT 630 NOT NULL,
    "breakfastLocation" text,
    "breakfastNote" text,
    "breakfastStartMinutes" integer DEFAULT 360 NOT NULL,
    "spinAllowRestaurant" boolean DEFAULT true NOT NULL,
    "spinAllowRoom" boolean DEFAULT true NOT NULL,
    "spinBudgetPremium" integer DEFAULT 15000 NOT NULL,
    "spinBudgetStandard" integer DEFAULT 10000 NOT NULL,
    "spinEnabled" boolean DEFAULT false NOT NULL,
    "spinEndsOn" date,
    "spinMaxItemPrice" integer DEFAULT 10000 NOT NULL,
    "spinStartsOn" date,
    "spinsPerStay" integer DEFAULT 5 NOT NULL,
    "spinGiftChance" integer DEFAULT 45 NOT NULL,
    "spinFreeSpinChance" integer DEFAULT 10 NOT NULL,
    "liveSince" timestamp(3) without time zone,
    "cashHandoverFrom" timestamp(3) without time zone,
    "financeAuthorizationLimit" integer,
    CONSTRAINT hotel_settings_finance_limit_ok CHECK ((("financeAuthorizationLimit" IS NULL) OR ("financeAuthorizationLimit" >= 0))),
    CONSTRAINT hotel_settings_singleton CHECK ((id = 1))
);

CREATE TABLE public.inventory_categories (
    id text NOT NULL,
    name text NOT NULL,
    "departmentId" text,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.inventory_departments (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.inventory_items (
    id text NOT NULL,
    name text NOT NULL,
    sku text,
    "categoryId" text NOT NULL,
    "departmentId" text NOT NULL,
    unit text NOT NULL,
    quantity double precision DEFAULT 0 NOT NULL,
    "minStock" double precision,
    "reorderLevel" double precision,
    "maxStock" double precision,
    "costPerUnit" integer DEFAULT 0 NOT NULL,
    "supplierId" text,
    location text,
    "tracksExpiry" boolean DEFAULT false NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    notes text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.inventory_movements (
    id text NOT NULL,
    "itemId" text NOT NULL,
    kind text NOT NULL,
    reason text NOT NULL,
    note text,
    change double precision NOT NULL,
    before double precision,
    after double precision,
    unit text NOT NULL,
    "unitCost" integer,
    "totalCost" integer,
    "supplierId" text,
    reference text,
    "expiresOn" date,
    "expiryCleared" boolean DEFAULT false NOT NULL,
    "departmentId" text,
    "orderId" text,
    status text DEFAULT 'POSTED'::text NOT NULL,
    "recordedById" text,
    "recordedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "approvedById" text,
    "approvedAt" timestamp(3) without time zone,
    "decisionNote" text
);

CREATE TABLE public.invoice_items (
    id text NOT NULL,
    "invoiceId" text NOT NULL,
    kind public."InvoiceItemKind" NOT NULL,
    description text NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    "unitAmount" integer NOT NULL,
    "grossAmount" integer NOT NULL,
    "discountAmount" integer DEFAULT 0 NOT NULL,
    "netAmount" integer NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "sourceId" text,
    "sourceType" text,
    "guestName" text,
    "reservationId" text,
    "roomNumber" text,
    "serviceFrom" date,
    "serviceTo" date
);

CREATE TABLE public.invoices (
    id text NOT NULL,
    number text NOT NULL,
    status public."InvoiceStatus" DEFAULT 'DRAFT'::public."InvoiceStatus" NOT NULL,
    "guestId" text,
    "corporateCustomerId" text,
    "reservationId" text,
    "issueDate" date,
    "dueDate" date,
    "grossAmount" integer DEFAULT 0 NOT NULL,
    "discountAmount" integer DEFAULT 0 NOT NULL,
    "netAmount" integer DEFAULT 0 NOT NULL,
    "paidAmount" integer DEFAULT 0 NOT NULL,
    "balanceAmount" integer DEFAULT 0 NOT NULL,
    notes text,
    "createdById" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "cancelledAt" timestamp(3) without time zone,
    "cancelReason" text,
    "paymentTermDays" integer,
    "verifyToken" text,
    "groupId" text
);

CREATE TABLE public.ledger_entries (
    id text NOT NULL,
    number text NOT NULL,
    kind public."LedgerEntryKind" NOT NULL,
    status public."LedgerEntryStatus" DEFAULT 'POSTED'::public."LedgerEntryStatus" NOT NULL,
    amount integer NOT NULL,
    "accountId" text NOT NULL,
    "toAccountId" text,
    description text NOT NULL,
    reference text,
    notes text,
    "occurredAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "businessDate" date NOT NULL,
    "attachmentFileId" text,
    "cashCountId" text,
    "createdById" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "reversedAt" timestamp(3) without time zone,
    "reversedById" text,
    "reversalReason" text
);

CREATE TABLE public.media_assets (
    id text NOT NULL,
    title text NOT NULL,
    category public."MediaCategory" NOT NULL,
    description text,
    "altText" text NOT NULL,
    url text,
    "fileId" text,
    "roomTypeId" text,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "isFeatured" boolean DEFAULT false NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "isIllustrative" boolean DEFAULT false NOT NULL,
    "creditText" text,
    "createdById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    height integer,
    width integer
);

CREATE TABLE public.menu_categories (
    id text NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    type public."MenuItemType" NOT NULL,
    "revenueKind" public."RevenueKind" NOT NULL,
    description text,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.menu_category_translations (
    id text NOT NULL,
    "parentId" text NOT NULL,
    locale text NOT NULL,
    name text,
    description text,
    "updatedById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.menu_item_translations (
    id text NOT NULL,
    "parentId" text NOT NULL,
    locale text NOT NULL,
    name text,
    description text,
    "updatedById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.menu_items (
    id text NOT NULL,
    "categoryId" text NOT NULL,
    name text NOT NULL,
    description text,
    price integer NOT NULL,
    type public."MenuItemType" NOT NULL,
    subcategory text,
    "imageId" text,
    "isAvailable" boolean DEFAULT true NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "createdById" text,
    "updatedById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "isFeatured" boolean DEFAULT false NOT NULL
);

CREATE TABLE public.mobile_payments (
    id text NOT NULL,
    provider text DEFAULT 'NTZS'::text NOT NULL,
    "depositId" text,
    status public."MobilePaymentStatus" DEFAULT 'PENDING'::public."MobilePaymentStatus" NOT NULL,
    amount integer NOT NULL,
    phone text NOT NULL,
    purpose text NOT NULL,
    "reservationId" text,
    "orderIds" text[] DEFAULT ARRAY[]::text[],
    livemode boolean DEFAULT false NOT NULL,
    "requestedById" text,
    "handedOverById" text,
    "pspReference" text,
    "paymentId" text,
    "orderPaymentIds" text[] DEFAULT ARRAY[]::text[],
    "lastError" text,
    "completedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "attentionAt" timestamp(3) without time zone,
    "resolvedAt" timestamp(3) without time zone,
    "resolvedById" text,
    "resolvedNote" text,
    "clientKey" text,
    "expiresAt" timestamp(3) without time zone,
    initiator text DEFAULT 'STAFF'::text NOT NULL,
    "invoiceId" text,
    "lastCheckedAt" timestamp(3) without time zone,
    "publicToken" text,
    source text,
    "targetKey" text,
    "tripId" text,
    "overstayAmount" integer
);

CREATE TABLE public.money_accounts (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    kind public."MoneyAccountKind" NOT NULL,
    "openingBalance" integer DEFAULT 0 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "acceptsExpenses" boolean DEFAULT true NOT NULL,
    "acceptsPayments" boolean DEFAULT true NOT NULL,
    "accountNumber" text,
    currency text DEFAULT 'TZS'::text NOT NULL,
    "holderName" text,
    "updatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.notification_deliveries (
    id text NOT NULL,
    "dailyReportId" text,
    "reservationId" text,
    purpose text NOT NULL,
    channel text NOT NULL,
    recipient text NOT NULL,
    status public."DeliveryStatus" DEFAULT 'PENDING'::public."DeliveryStatus" NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    "lastError" text,
    "providerResponse" text,
    "sentAt" timestamp(3) without time zone,
    "deliveredAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "shiftReportId" text,
    "claimedAt" timestamp(3) without time zone,
    "staffReportId" text
);

CREATE TABLE public.payment_corrections (
    id text NOT NULL,
    "paymentId" text NOT NULL,
    "fromMethodId" text NOT NULL,
    "toMethodId" text NOT NULL,
    "fromReference" text,
    "toReference" text,
    amount integer NOT NULL,
    reason text NOT NULL,
    "changedById" text NOT NULL,
    "changedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "businessDate" date NOT NULL,
    "fromAccountId" text,
    "toAccountId" text
);

CREATE TABLE public.payment_methods (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "accountId" text
);

CREATE TABLE public.payments (
    id text NOT NULL,
    kind public."PaymentKind" DEFAULT 'PAYMENT'::public."PaymentKind" NOT NULL,
    status public."PaymentStatus" DEFAULT 'POSTED'::public."PaymentStatus" NOT NULL,
    amount integer NOT NULL,
    "methodId" text NOT NULL,
    reference text,
    notes text,
    "receivedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "businessDate" date NOT NULL,
    "reservationId" text,
    "invoiceId" text,
    "corporateCustomerId" text,
    "recordedById" text NOT NULL,
    "reversedAt" timestamp(3) without time zone,
    "reversedById" text,
    "reversalReason" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "reversalBusinessDate" date,
    "accountId" text NOT NULL,
    "creditedAt" timestamp(3) without time zone,
    "creditedToId" text,
    CONSTRAINT payments_amount_positive CHECK ((amount > 0))
);

CREATE TABLE public.permissions (
    id text NOT NULL,
    code text NOT NULL,
    description text NOT NULL
);

CREATE TABLE public.price_rules (
    id text NOT NULL,
    name text NOT NULL,
    scope public."PromotionScope" DEFAULT 'ROOM_TYPES'::public."PromotionScope" NOT NULL,
    "roomTypeIds" text[] DEFAULT ARRAY[]::text[],
    "roomIds" text[] DEFAULT ARRAY[]::text[],
    price integer NOT NULL,
    "startDate" date NOT NULL,
    "endDate" date NOT NULL,
    "daysOfWeek" integer[] DEFAULT ARRAY[]::integer[],
    priority integer DEFAULT 10 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdById" text,
    "updatedById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.promotions (
    id text NOT NULL,
    name text NOT NULL,
    type public."PromotionType" NOT NULL,
    value integer NOT NULL,
    scope public."PromotionScope" DEFAULT 'ALL'::public."PromotionScope" NOT NULL,
    "roomTypeIds" text[] DEFAULT ARRAY[]::text[],
    "roomIds" text[] DEFAULT ARRAY[]::text[],
    channel public."PromotionChannel" DEFAULT 'ALL'::public."PromotionChannel" NOT NULL,
    "startDate" date,
    "endDate" date,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdById" text,
    "updatedById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "daysOfWeek" integer[] DEFAULT ARRAY[]::integer[],
    priority integer DEFAULT 10 NOT NULL
);

CREATE TABLE public.rate_limit_buckets (
    key text NOT NULL,
    count integer NOT NULL,
    "windowStart" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.recipe_lines (
    id text NOT NULL,
    "menuItemId" text NOT NULL,
    "itemId" text NOT NULL,
    quantity double precision NOT NULL,
    unit text NOT NULL
);

CREATE TABLE public.reservation_charges (
    id text NOT NULL,
    "reservationId" text NOT NULL,
    description text NOT NULL,
    amount integer NOT NULL,
    "businessDate" date NOT NULL,
    "isVoided" boolean DEFAULT false NOT NULL,
    "voidReason" text,
    "createdById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    category text,
    kind public."RevenueKind" DEFAULT 'OTHER'::public."RevenueKind" NOT NULL,
    "restaurantOrderId" text,
    "menuItemId" text,
    CONSTRAINT charges_amount_positive CHECK (((amount > 0) OR ((category = 'BILL_DISCOUNT'::text) AND (amount < 0))))
);

CREATE TABLE public.reservation_guests (
    "reservationId" text NOT NULL,
    "guestId" text NOT NULL,
    "isPrimary" boolean DEFAULT false NOT NULL
);

CREATE TABLE public.reservation_rooms (
    id text NOT NULL,
    "reservationId" text NOT NULL,
    "roomId" text NOT NULL,
    "roomTypeId" text NOT NULL,
    status public."ReservationStatus" DEFAULT 'RESERVED'::public."ReservationStatus" NOT NULL,
    "startAt" timestamp(3) without time zone NOT NULL,
    "endAt" timestamp(3) without time zone NOT NULL,
    "arrivalDate" date NOT NULL,
    "departureDate" date NOT NULL,
    nights integer NOT NULL,
    "isDayUse" boolean DEFAULT false NOT NULL,
    "isLateArrival" boolean DEFAULT false NOT NULL,
    adults integer DEFAULT 1 NOT NULL,
    children integer DEFAULT 0 NOT NULL,
    "ratePerNight" integer NOT NULL,
    "discountPerNight" integer DEFAULT 0 NOT NULL,
    "discountOverridden" boolean DEFAULT false NOT NULL,
    "discountReason" text,
    "grossAmount" integer NOT NULL,
    "discountAmount" integer NOT NULL,
    "netAmount" integer NOT NULL,
    "checkedInAt" timestamp(3) without time zone,
    "checkedInById" text,
    "checkedOutAt" timestamp(3) without time zone,
    "checkedOutById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "earlyDepartureReason" text,
    "lateCheckoutNote" text,
    "lateCheckoutUntil" timestamp(3) without time zone,
    "promoDiscountPerNight" integer DEFAULT 0 NOT NULL,
    "promotionId" text,
    "promotionName" text,
    "discountSetAt" timestamp(3) without time zone,
    "discountSetById" text,
    "releasedAt" timestamp(3) without time zone,
    "releasedById" text,
    CONSTRAINT reservation_rooms_amounts CHECK ((("ratePerNight" >= 0) AND ("discountPerNight" >= 0) AND ("discountPerNight" <= "ratePerNight") AND ("grossAmount" >= 0) AND ("discountAmount" >= 0) AND ("netAmount" = ("grossAmount" - "discountAmount")))),
    CONSTRAINT reservation_rooms_valid_range CHECK (("endAt" > "startAt"))
);

CREATE TABLE public.reservations (
    id text NOT NULL,
    reference text NOT NULL,
    "manageToken" text NOT NULL,
    "sourceId" text NOT NULL,
    "externalReference" text,
    "guestId" text NOT NULL,
    "corporateCustomerId" text,
    status public."ReservationStatus" DEFAULT 'RESERVED'::public."ReservationStatus" NOT NULL,
    adults integer DEFAULT 1 NOT NULL,
    children integer DEFAULT 0 NOT NULL,
    "arrivalDate" date NOT NULL,
    "departureDate" date NOT NULL,
    "specialRequests" text,
    "internalNotes" text,
    "grossAmount" integer DEFAULT 0 NOT NULL,
    "discountAmount" integer DEFAULT 0 NOT NULL,
    "chargesAmount" integer DEFAULT 0 NOT NULL,
    "netAmount" integer DEFAULT 0 NOT NULL,
    "paidAmount" integer DEFAULT 0 NOT NULL,
    "balanceAmount" integer DEFAULT 0 NOT NULL,
    "createdById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "businessDate" date NOT NULL,
    "confirmedAt" timestamp(3) without time zone,
    "cancelledAt" timestamp(3) without time zone,
    "cancelReason" text,
    "noShowAt" timestamp(3) without time zone,
    eta text,
    "externalData" jsonb,
    "welcomeChecklist" jsonb,
    "billTo" public."BillTo" DEFAULT 'GUEST'::public."BillTo" NOT NULL,
    "companyBilledAmount" integer DEFAULT 0 NOT NULL,
    "companyCovers" text[] DEFAULT ARRAY[]::text[],
    "paymentTermDays" integer,
    "holdUntil" timestamp(3) without time zone,
    "lateArrivalNote" text,
    "lateArrivalNotedAt" timestamp(3) without time zone,
    "reminderSentAt" timestamp(3) without time zone,
    "companyName" text,
    kind public."ReservationKind" DEFAULT 'STAY'::public."ReservationKind" NOT NULL,
    "groupId" text,
    "guestToken" text,
    "leaveOwingAt" timestamp(3) without time zone,
    "leaveOwingById" text,
    "leaveOwingReason" text,
    "leaveOwingUpTo" integer,
    "bookingQrId" text
);

CREATE TABLE public.restaurant_locations (
    id text NOT NULL,
    kind public."RestaurantLocationKind" NOT NULL,
    area public."DiningArea",
    number integer,
    name text NOT NULL,
    "qrToken" text NOT NULL,
    "qrActive" boolean DEFAULT true NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "regeneratedAt" timestamp(3) without time zone,
    "qrById" text,
    "scanCount" integer DEFAULT 0 NOT NULL,
    "lastScannedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "blockedAs" text,
    "blockedAt" timestamp(3) without time zone,
    "blockedById" text,
    "blockedReason" text,
    "waiterId" text
);

CREATE TABLE public.restaurant_order_events (
    id text NOT NULL,
    "orderId" text NOT NULL,
    "from" public."RestaurantOrderStatus",
    "to" public."RestaurantOrderStatus" NOT NULL,
    "byId" text,
    "byLabel" text,
    note text,
    at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "byRole" text
);

CREATE TABLE public.restaurant_order_items (
    id text NOT NULL,
    "orderId" text NOT NULL,
    "menuItemId" text,
    name text NOT NULL,
    "unitPrice" integer NOT NULL,
    quantity integer NOT NULL,
    "lineTotal" integer NOT NULL,
    type public."MenuItemType" NOT NULL,
    "revenueKind" public."RevenueKind" NOT NULL,
    "preparedAt" timestamp(3) without time zone,
    "addedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "addedById" text,
    "paymentId" text,
    round integer DEFAULT 1 NOT NULL,
    "discountAmount" integer DEFAULT 0 NOT NULL,
    "stockUsedAt" timestamp(3) without time zone,
    "nameI18n" jsonb
);

CREATE TABLE public.restaurant_order_payments (
    id text NOT NULL,
    "orderId" text NOT NULL,
    amount integer NOT NULL,
    fee integer DEFAULT 0 NOT NULL,
    "accountId" text NOT NULL,
    "paymentMethodId" text NOT NULL,
    reference text,
    "collectedById" text,
    "collectedByRole" text,
    "collectedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "confirmedById" text,
    "confirmedByRole" text,
    "confirmedAt" timestamp(3) without time zone,
    status text DEFAULT 'POSTED'::text NOT NULL,
    "reversedById" text,
    "reversedAt" timestamp(3) without time zone,
    "reverseReason" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "atCounter" boolean DEFAULT false NOT NULL,
    "handedOverById" text,
    "notReceived" boolean DEFAULT false NOT NULL,
    online boolean DEFAULT false NOT NULL
);

CREATE TABLE public.restaurant_orders (
    id text NOT NULL,
    number text NOT NULL,
    type public."RestaurantOrderType" NOT NULL,
    status public."RestaurantOrderStatus" DEFAULT 'PENDING'::public."RestaurantOrderStatus" NOT NULL,
    settlement public."RestaurantSettlement" NOT NULL,
    "reservationId" text,
    "roomNumber" text,
    "customerName" text,
    "tableLabel" text,
    notes text,
    "foodSubtotal" integer NOT NULL,
    "drinksSubtotal" integer NOT NULL,
    "serviceFee" integer DEFAULT 0 NOT NULL,
    total integer NOT NULL,
    "accountId" text,
    "paymentReference" text,
    "businessDate" date NOT NULL,
    "createdById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "statusChangedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "cancelReason" text,
    source text DEFAULT 'RESTAURANT'::text NOT NULL,
    "acceptedAt" timestamp(3) without time zone,
    "cancelledAt" timestamp(3) without time zone,
    "cancelledById" text,
    "clientKey" text,
    "completedAt" timestamp(3) without time zone,
    "customerEmail" text,
    "customerPhone" text,
    "deliveredAt" timestamp(3) without time zone,
    "guestId" text,
    "paidAt" timestamp(3) without time zone,
    "readyAt" timestamp(3) without time zone,
    "readyById" text,
    "trackToken" text,
    "acceptedById" text,
    "deliveredById" text,
    "deliveredTo" text,
    "preparingAt" timestamp(3) without time zone,
    "takenAt" timestamp(3) without time zone,
    "takenById" text,
    "locationId" text,
    "paidAmount" integer DEFAULT 0 NOT NULL,
    "paymentStatus" public."OrderPaymentStatus" DEFAULT 'UNPAID'::public."OrderPaymentStatus" NOT NULL,
    round integer DEFAULT 1 NOT NULL,
    "deliveryAddress" text,
    "customerPaidAt" timestamp(3) without time zone,
    "customerPaidToId" text,
    "customerPayRef" text,
    "paymentProofFileId" text,
    "sessionId" text,
    "discountAmount" integer DEFAULT 0 NOT NULL,
    "discountById" text,
    "discountReason" text,
    "assignedToId" text,
    "payOnlineAt" timestamp(3) without time zone,
    "noteCodes" text[] DEFAULT ARRAY[]::text[],
    "giftValue" integer DEFAULT 0 NOT NULL,
    "isGift" boolean DEFAULT false NOT NULL
);

CREATE TABLE public.revenue_categories (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    kind public."RevenueKind" NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL
);

CREATE TABLE public.revenue_transactions (
    id text NOT NULL,
    "categoryId" text NOT NULL,
    kind public."RevenueKind" NOT NULL,
    amount integer NOT NULL,
    "paymentMethodId" text NOT NULL,
    description text,
    notes text,
    "occurredAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "businessDate" date NOT NULL,
    "recordedById" text NOT NULL,
    "isVoided" boolean DEFAULT false NOT NULL,
    "voidReason" text,
    "voidedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "accountId" text NOT NULL,
    "restaurantOrderId" text,
    "transportTripId" text,
    "orderPaymentId" text,
    CONSTRAINT revenue_amount_positive CHECK ((amount > 0))
);

CREATE TABLE public.role_permissions (
    "roleId" text NOT NULL,
    "permissionId" text NOT NULL
);

CREATE TABLE public.roles (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    description text,
    "isSystem" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.room_assignments (
    id text NOT NULL,
    "reservationRoomId" text NOT NULL,
    "fromRoomId" text NOT NULL,
    "toRoomId" text NOT NULL,
    reason text,
    "priceDifference" integer,
    "changedById" text,
    "changedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    charged integer DEFAULT 0 NOT NULL,
    compensation integer DEFAULT 0 NOT NULL,
    "effectiveDate" date,
    "fromTypeName" text,
    "newStandardPrice" integer,
    nights integer DEFAULT 0 NOT NULL,
    "oldPrice" integer,
    "oldRoomStatus" text,
    "reasonCode" text,
    source text DEFAULT 'CUSTOMER'::text NOT NULL,
    "toTypeName" text
);

CREATE TABLE public.room_blocks (
    id text NOT NULL,
    "roomId" text NOT NULL,
    type public."RoomBlockType" NOT NULL,
    "startDate" date NOT NULL,
    "endDate" date,
    reason text,
    "createdById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "closedAt" timestamp(3) without time zone
);

CREATE TABLE public.room_nights (
    id text NOT NULL,
    "reservationRoomId" text NOT NULL,
    "roomId" text NOT NULL,
    "roomTypeId" text NOT NULL,
    "sourceId" text NOT NULL,
    "businessDate" date NOT NULL,
    "isDayUse" boolean DEFAULT false NOT NULL,
    "grossAmount" integer NOT NULL,
    "discountAmount" integer NOT NULL,
    "netAmount" integer NOT NULL,
    "manualDiscount" integer DEFAULT 0 NOT NULL,
    "promoDiscount" integer DEFAULT 0 NOT NULL,
    "promotionId" text,
    "promotionName" text,
    "priceRuleId" text,
    "priceRuleName" text,
    "compById" text,
    "compReason" text,
    complimentary boolean DEFAULT false NOT NULL,
    "billDiscount" integer DEFAULT 0 NOT NULL
);

CREATE TABLE public.room_qr_codes (
    id text NOT NULL,
    "roomId" text NOT NULL,
    token text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    "generatedById" text,
    "regeneratedAt" timestamp(3) without time zone,
    "revokedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "lastScannedAt" timestamp(3) without time zone,
    "scanCount" integer DEFAULT 0 NOT NULL
);

CREATE TABLE public.room_reports (
    id text NOT NULL,
    "businessDate" date NOT NULL,
    data jsonb NOT NULL,
    version integer DEFAULT 1 NOT NULL,
    "generatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "generatedBy" text DEFAULT 'system'::text NOT NULL,
    automatic boolean DEFAULT false NOT NULL,
    reason text,
    "shareToken" text NOT NULL,
    "revokedAt" timestamp(3) without time zone,
    history jsonb DEFAULT '[]'::jsonb NOT NULL
);

CREATE TABLE public.room_status_history (
    id text NOT NULL,
    "roomId" text NOT NULL,
    "fromStatus" public."RoomStatus" NOT NULL,
    "toStatus" public."RoomStatus" NOT NULL,
    note text,
    "changedById" text,
    "changedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.room_type_amenities (
    "roomTypeId" text NOT NULL,
    "amenityId" text NOT NULL
);

CREATE TABLE public.room_type_translations (
    id text NOT NULL,
    "parentId" text NOT NULL,
    locale text NOT NULL,
    name text,
    "shortDescription" text,
    description text,
    "bedType" text,
    "updatedById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.room_types (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    "baseRate" integer NOT NULL,
    "displayRateUsd" integer,
    "maxAdults" integer DEFAULT 2 NOT NULL,
    "maxChildren" integer DEFAULT 1 NOT NULL,
    "bedType" text,
    "sizeSqm" integer,
    "shortDescription" text,
    description text,
    images jsonb DEFAULT '[]'::jsonb NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "isPublic" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    category public."RoomCategory" DEFAULT 'GUEST_ROOM'::public."RoomCategory" NOT NULL,
    "spinTier" text,
    "manualDiscountMax" integer,
    CONSTRAINT room_types_rate_positive CHECK ((("baseRate" > 0) OR (("baseRate" = 0) AND (NOT "isActive"))))
);

CREATE TABLE public.rooms (
    id text NOT NULL,
    number text NOT NULL,
    "roomTypeId" text NOT NULL,
    floor integer,
    status public."RoomStatus" DEFAULT 'AVAILABLE'::public."RoomStatus" NOT NULL,
    "statusNote" text,
    "statusChangedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    notes text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "serviceWaiterId" text,
    "spinTier" text
);

CREATE TABLE public.service_requests (
    id text NOT NULL,
    "reservationId" text,
    "roomId" text,
    "guestId" text,
    type public."RequestType" NOT NULL,
    priority public."RequestPriority" DEFAULT 'NORMAL'::public."RequestPriority" NOT NULL,
    description text NOT NULL,
    status public."RequestStatus" DEFAULT 'NEW'::public."RequestStatus" NOT NULL,
    "assignedToId" text,
    "createdById" text,
    "businessDate" date NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "completedAt" timestamp(3) without time zone,
    "orderId" text,
    resolution text,
    "acceptedAt" timestamp(3) without time zone,
    "clientKey" text,
    source text DEFAULT 'STAFF'::text NOT NULL
);

CREATE TABLE public.sessions (
    id text NOT NULL,
    "tokenHash" text NOT NULL,
    "userId" text NOT NULL,
    "expiresAt" timestamp(3) without time zone NOT NULL,
    "ipAddress" text,
    "userAgent" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "lastSeenAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "workAsUserId" text,
    "workAsStartedAt" timestamp(3) without time zone
);

CREATE TABLE public.shift_handover_notes (
    id text NOT NULL,
    "businessDate" date NOT NULL,
    kind public."HandoverNoteKind" DEFAULT 'SHIFT'::public."HandoverNoteKind" NOT NULL,
    "isImportant" boolean DEFAULT false NOT NULL,
    body text NOT NULL,
    "authorId" text NOT NULL,
    "resolvedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.shift_report_versions (
    id text NOT NULL,
    "shiftReportId" text NOT NULL,
    version integer NOT NULL,
    data jsonb NOT NULL,
    document jsonb NOT NULL,
    "summaryText" text NOT NULL,
    "generatedAt" timestamp(3) without time zone NOT NULL,
    "generatedBy" text NOT NULL,
    automatic boolean DEFAULT true NOT NULL,
    reason text,
    "replacedBy" text NOT NULL,
    "replacedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.shift_reports (
    id text NOT NULL,
    "shiftId" text NOT NULL,
    data jsonb NOT NULL,
    document jsonb NOT NULL,
    "summaryText" text NOT NULL,
    "generatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "generatedBy" text DEFAULT 'system'::text NOT NULL,
    automatic boolean DEFAULT true NOT NULL,
    version integer DEFAULT 1 NOT NULL,
    reason text,
    "shareToken" text NOT NULL,
    "shareExpiresAt" timestamp(3) without time zone NOT NULL,
    "sendSkipped" boolean DEFAULT false NOT NULL
);

CREATE TABLE public.shift_schedules (
    id text NOT NULL,
    "businessDate" date NOT NULL,
    "scheduledUserId" text NOT NULL,
    notes text,
    "createdById" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.site_content (
    key text NOT NULL,
    value jsonb NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "updatedById" text
);

CREATE TABLE public.spin_prizes (
    id text NOT NULL,
    "menuItemId" text NOT NULL,
    enabled boolean DEFAULT true NOT NULL,
    "valueOverride" integer,
    weight integer DEFAULT 1 NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.spin_qr_codes (
    id text NOT NULL,
    "roomId" text NOT NULL,
    token text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    "generatedById" text,
    "regeneratedAt" timestamp(3) without time zone,
    "scanCount" integer DEFAULT 0 NOT NULL,
    "lastScannedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.spin_results (
    id text NOT NULL,
    "sessionId" text NOT NULL,
    "spinNumber" integer NOT NULL,
    "clientKey" text NOT NULL,
    "menuItemId" text,
    name text NOT NULL,
    "nameI18n" jsonb,
    value integer NOT NULL,
    fulfilment text,
    "orderId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "claimedAt" timestamp(3) without time zone,
    kind text DEFAULT 'GIFT'::text NOT NULL,
    bonus boolean DEFAULT false NOT NULL,
    "prizeNumber" integer,
    wheel jsonb,
    "stopIndex" integer,
    CONSTRAINT spin_results_gift_check CHECK ((((kind = 'GIFT'::text) AND ("menuItemId" IS NOT NULL) AND ("prizeNumber" IS NOT NULL) AND ("prizeNumber" >= 1)) OR ((kind <> 'GIFT'::text) AND ("menuItemId" IS NULL) AND ("prizeNumber" IS NULL) AND ("orderId" IS NULL) AND (fulfilment IS NULL) AND (value = 0)))),
    CONSTRAINT spin_results_kind_check CHECK ((kind = ANY (ARRAY['GIFT'::text, 'FREE_SPIN'::text, 'TRY_AGAIN'::text]))),
    CONSTRAINT spin_results_number_check CHECK (("spinNumber" >= 1)),
    CONSTRAINT spin_results_value_check CHECK ((value >= 0))
);

CREATE TABLE public.spin_sessions (
    id text NOT NULL,
    "reservationRoomId" text NOT NULL,
    "reservationId" text NOT NULL,
    "roomId" text NOT NULL,
    "roomNumber" text NOT NULL,
    "guestName" text NOT NULL,
    tier text NOT NULL,
    "spinsAllowed" integer NOT NULL,
    budget integer NOT NULL,
    "spinsUsed" integer DEFAULT 0 NOT NULL,
    "valueUsed" integer DEFAULT 0 NOT NULL,
    fulfilment text,
    "introSeenAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "prizesAllowed" integer DEFAULT 2 NOT NULL,
    "prizesWon" integer DEFAULT 0 NOT NULL,
    "bonusAwarded" boolean DEFAULT false NOT NULL,
    "bonusUsed" boolean DEFAULT false NOT NULL,
    "endedAt" timestamp(3) without time zone,
    "endedWhy" text,
    CONSTRAINT spin_sessions_bonus_check CHECK (("bonusAwarded" OR (NOT "bonusUsed"))),
    CONSTRAINT spin_sessions_prizes_check CHECK ((("prizesWon" >= 0) AND ("prizesWon" <= "prizesAllowed"))),
    CONSTRAINT spin_sessions_spins_check CHECK ((("spinsUsed" >= 0) AND ("spinsUsed" <= "spinsAllowed"))),
    CONSTRAINT spin_sessions_value_check CHECK ((("valueUsed" >= 0) AND ("valueUsed" <= budget)))
);

CREATE TABLE public.staff_reports (
    id text NOT NULL,
    key text NOT NULL,
    kind text NOT NULL,
    "fromDate" date NOT NULL,
    "toDate" date NOT NULL,
    "userId" text,
    department public."ShiftDepartment",
    data jsonb NOT NULL,
    "summaryText" text NOT NULL,
    "generatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "generatedBy" text DEFAULT 'system'::text NOT NULL,
    "shareToken" text NOT NULL,
    "shareExpiresAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.stock_deliveries (
    id text NOT NULL,
    "requestId" text NOT NULL,
    "receivedById" text NOT NULL,
    "receivedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    note text
);

CREATE TABLE public.stock_delivery_lines (
    id text NOT NULL,
    "deliveryId" text NOT NULL,
    "itemId" text NOT NULL,
    quantity double precision NOT NULL,
    "rejectedQty" double precision DEFAULT 0 NOT NULL,
    problem text,
    note text,
    "expiresOn" date,
    "movementId" text,
    CONSTRAINT stock_delivery_lines_ok CHECK (((quantity >= (0)::double precision) AND ("rejectedQty" >= (0)::double precision) AND ((quantity > (0)::double precision) OR ("rejectedQty" > (0)::double precision))))
);

CREATE TABLE public.stock_documents (
    id text NOT NULL,
    "requestId" text NOT NULL,
    kind text NOT NULL,
    "fileId" text NOT NULL,
    note text,
    "uploadedById" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "refId" text
);

CREATE TABLE public.stock_quote_lines (
    id text NOT NULL,
    "quoteId" text NOT NULL,
    "itemId" text NOT NULL,
    quantity double precision NOT NULL,
    "unitPrice" integer NOT NULL,
    "lineTotal" integer NOT NULL,
    CONSTRAINT stock_quote_lines_ok CHECK (((quantity > (0)::double precision) AND ("unitPrice" >= 0) AND ("lineTotal" >= 0)))
);

CREATE TABLE public.stock_quotes (
    id text NOT NULL,
    "requestId" text NOT NULL,
    "supplierId" text,
    "supplierName" text,
    contact text,
    total integer NOT NULL,
    "validUntil" date,
    "deliveryDays" integer,
    note text,
    "recordedById" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT stock_quotes_total_ok CHECK ((total >= 0))
);

CREATE TABLE public.stock_request_events (
    id text NOT NULL,
    "requestId" text NOT NULL,
    action text NOT NULL,
    "fromStatus" text,
    "toStatus" text,
    "byId" text,
    "byLabel" text,
    "byRole" text,
    reason text,
    before jsonb,
    after jsonb,
    at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.stock_request_items (
    id text NOT NULL,
    "requestId" text NOT NULL,
    name text NOT NULL,
    quantity double precision NOT NULL,
    unit text NOT NULL,
    note text,
    "approvedQty" double precision,
    "expiresOn" date,
    "inventoryItemId" text,
    "lineTotal" integer,
    "movementId" text,
    "purchasedQty" double precision,
    "removedAt" timestamp(3) without time zone,
    "unitPrice" integer,
    "orderedQty" double precision,
    "orderedUnitPrice" integer,
    "receivedQty" double precision DEFAULT 0 NOT NULL,
    CONSTRAINT stock_request_items_received_ok CHECK (("receivedQty" >= (0)::double precision))
);

CREATE TABLE public.stock_requests (
    id text NOT NULL,
    number text NOT NULL,
    department text NOT NULL,
    status text DEFAULT 'SUBMITTED'::text NOT NULL,
    urgent boolean DEFAULT false NOT NULL,
    "neededBy" date,
    note text,
    "requestedById" text NOT NULL,
    "decidedById" text,
    "decidedAt" timestamp(3) without time zone,
    "decisionNote" text,
    "receivedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "accountId" text,
    "cancelledAt" timestamp(3) without time zone,
    "correctionNote" text,
    "departmentId" text,
    "expenseId" text,
    "finalApprovedAt" timestamp(3) without time zone,
    "finalApprovedById" text,
    "noReceiptReason" text,
    "purchaseNote" text,
    "purchaseNumber" text,
    "purchaseTotal" integer,
    "purchasedAt" timestamp(3) without time zone,
    "purchasedById" text,
    reason text,
    "receiptFileId" text,
    "receiptNumber" text,
    "submittedAt" timestamp(3) without time zone,
    "supplierId" text,
    "supplierName" text,
    "approvedBudget" integer,
    "clientKey" text,
    "estimatedTotal" integer,
    priority text DEFAULT 'NORMAL'::text NOT NULL,
    title text,
    "authorizationNote" text,
    "authorizedAt" timestamp(3) without time zone,
    "authorizedById" text,
    "chosenQuoteId" text,
    "expectedDeliveryOn" date,
    "orderNote" text,
    "orderNumber" text,
    "orderTotal" integer,
    "orderedAt" timestamp(3) without time zone,
    "orderedById" text,
    CONSTRAINT stock_requests_money_ok CHECK (((("estimatedTotal" IS NULL) OR ("estimatedTotal" >= 0)) AND (("approvedBudget" IS NULL) OR ("approvedBudget" >= 0)))),
    CONSTRAINT stock_requests_order_ok CHECK ((("orderTotal" IS NULL) OR ("orderTotal" >= 0))),
    CONSTRAINT stock_requests_priority_ok CHECK ((priority = ANY (ARRAY['LOW'::text, 'NORMAL'::text, 'HIGH'::text, 'URGENT'::text])))
);

CREATE TABLE public.stored_files (
    id text NOT NULL,
    purpose text NOT NULL,
    "fileName" text NOT NULL,
    "contentType" text NOT NULL,
    size integer NOT NULL,
    data bytea NOT NULL,
    "uploadedById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.supplier_invoices (
    id text NOT NULL,
    "requestId" text NOT NULL,
    number text NOT NULL,
    "supplierId" text,
    "supplierName" text,
    amount integer NOT NULL,
    "invoiceDate" date NOT NULL,
    "dueOn" date,
    status text DEFAULT 'RECEIVED'::text NOT NULL,
    note text,
    "recordedById" text NOT NULL,
    "recordedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "verifiedById" text,
    "verifiedAt" timestamp(3) without time zone,
    "verifyNote" text,
    "paidAmount" integer DEFAULT 0 NOT NULL,
    CONSTRAINT supplier_invoices_amounts_ok CHECK (((amount > 0) AND ("paidAmount" >= 0) AND ("paidAmount" <= amount))),
    CONSTRAINT supplier_invoices_status_ok CHECK ((status = ANY (ARRAY['RECEIVED'::text, 'VERIFIED'::text, 'DISPUTED'::text, 'PART_PAID'::text, 'PAID'::text, 'CANCELLED'::text])))
);

CREATE TABLE public.supplier_payments (
    id text NOT NULL,
    "invoiceId" text NOT NULL,
    amount integer NOT NULL,
    "accountId" text NOT NULL,
    "paidOn" date NOT NULL,
    reference text,
    note text,
    "paidById" text NOT NULL,
    "expenseId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "clientKey" text,
    CONSTRAINT supplier_payments_amount_ok CHECK ((amount > 0))
);

CREATE TABLE public.suppliers (
    id text NOT NULL,
    name text NOT NULL,
    "contactName" text,
    phone text,
    email text,
    notes text,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.system_events (
    id text NOT NULL,
    kind text NOT NULL,
    source text NOT NULL,
    fingerprint text NOT NULL,
    status text NOT NULL,
    message text NOT NULL,
    detail jsonb,
    count integer DEFAULT 1 NOT NULL,
    "firstSeenAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "lastSeenAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.table_moves (
    id text NOT NULL,
    "sessionId" text,
    "tableReservationId" text,
    "fromLocationId" text NOT NULL,
    "toLocationId" text NOT NULL,
    reason text,
    "byId" text,
    "byLabel" text,
    at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.table_reservations (
    id text NOT NULL,
    reference text NOT NULL,
    status public."TableReservationStatus" DEFAULT 'BOOKED'::public."TableReservationStatus" NOT NULL,
    "locationId" text NOT NULL,
    "guestId" text NOT NULL,
    "reservedFor" timestamp(3) without time zone NOT NULL,
    date date NOT NULL,
    "guestCount" integer NOT NULL,
    notes text,
    "createdById" text,
    "updatedById" text,
    "confirmedAt" timestamp(3) without time zone,
    "seatedAt" timestamp(3) without time zone,
    "cancelledAt" timestamp(3) without time zone,
    "cancelReason" text,
    "noShowAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "partyId" text,
    CONSTRAINT table_reservations_guest_count_check CHECK ((("guestCount" >= 1) AND ("guestCount" <= 60)))
);

CREATE TABLE public.thank_you_notes (
    id text NOT NULL,
    "reservationId" text NOT NULL,
    version integer NOT NULL,
    token text NOT NULL,
    snapshot jsonb NOT NULL,
    reason text,
    "createdById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.transport_service_option_translations (
    id text NOT NULL,
    "parentId" text NOT NULL,
    locale text NOT NULL,
    name text,
    description text,
    "updatedById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.transport_service_options (
    id text NOT NULL,
    "serviceId" text NOT NULL,
    name text NOT NULL,
    description text,
    price integer NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL
);

CREATE TABLE public.transport_service_translations (
    id text NOT NULL,
    "parentId" text NOT NULL,
    locale text NOT NULL,
    name text,
    description text,
    "updatedById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.transport_services (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    description text,
    type public."TripType" NOT NULL,
    price integer NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "isPublic" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE public.transport_trips (
    id text NOT NULL,
    reference text NOT NULL,
    type public."TripType" NOT NULL,
    status public."TripStatus" DEFAULT 'REQUESTED'::public."TripStatus" NOT NULL,
    "reservationId" text,
    "guestId" text,
    "passengerName" text NOT NULL,
    "passengerPhone" text,
    "pickupAt" timestamp(3) without time zone NOT NULL,
    "businessDate" date NOT NULL,
    "pickupLocation" text NOT NULL,
    destination text NOT NULL,
    "flightNumber" text,
    passengers integer DEFAULT 1 NOT NULL,
    "driverId" text,
    "vehicleId" text,
    charge integer,
    "chargeId" text,
    notes text,
    source text DEFAULT 'STAFF'::text NOT NULL,
    "cancelReason" text,
    "createdById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "completedAt" timestamp(3) without time zone,
    bags integer DEFAULT 0 NOT NULL,
    "confirmedAt" timestamp(3) without time zone,
    "confirmedById" text,
    "driverName" text,
    "driverPhone" text,
    "paidAt" timestamp(3) without time zone,
    "passengerEmail" text,
    "priceAdjustedAt" timestamp(3) without time zone,
    "priceAdjustedById" text,
    "priceReason" text,
    "reservationRef" text,
    "roomNumber" text,
    "serviceId" text,
    "standardPrice" integer,
    "vehicleName" text,
    "vehiclePlate" text,
    "priceOption" text,
    "payToken" text
);

CREATE TABLE public.users (
    id text NOT NULL,
    email text NOT NULL,
    "fullName" text NOT NULL,
    phone text,
    "passwordHash" text NOT NULL,
    "roleId" text NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "mustChangePassword" boolean DEFAULT false NOT NULL,
    "lastLoginAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "alertSoundOff" boolean DEFAULT false NOT NULL,
    "pinFailedCount" integer DEFAULT 0 NOT NULL,
    "pinHash" text,
    "pinLockedUntil" timestamp(3) without time zone,
    "pinSetAt" timestamp(3) without time zone,
    "staffCode" text,
    "preferredLanguage" text DEFAULT 'en'::text NOT NULL,
    "removedAt" timestamp(3) without time zone
);

CREATE TABLE public.vehicles (
    id text NOT NULL,
    name text NOT NULL,
    "plateNumber" text,
    capacity integer DEFAULT 4 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    notes text
);

CREATE TABLE public.waiter_assignments (
    id text NOT NULL,
    scope text NOT NULL,
    "orderId" text,
    "locationId" text,
    "roomNumber" text,
    kind text NOT NULL,
    via text NOT NULL,
    "fromUserId" text,
    "toUserId" text,
    reason text,
    "byId" text,
    "byLabel" text,
    "byRole" text,
    "deviceUserId" text,
    "batchId" text,
    at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.withdrawals (
    id text NOT NULL,
    number text,
    provider text DEFAULT 'NTZS'::text NOT NULL,
    status public."WithdrawalStatus" DEFAULT 'QUOTED'::public."WithdrawalStatus" NOT NULL,
    amount integer NOT NULL,
    "feeTzs" integer,
    "feeConfirmed" boolean DEFAULT false NOT NULL,
    "debitedTzs" integer,
    "receivedTzs" integer,
    "destinationKind" text NOT NULL,
    phone text,
    "bankCode" text,
    "accountNumber" text,
    "recipientName" text,
    "payoutRail" text,
    "quoteId" text,
    "quoteExpiresAt" timestamp(3) without time zone,
    "availableTzs" integer,
    "needsApproval" boolean DEFAULT false NOT NULL,
    "providerId" text,
    "providerStatus" text,
    "payoutStatus" text,
    "payoutReference" text,
    "payoutReceipt" text,
    "providerMessage" text,
    livemode boolean DEFAULT false NOT NULL,
    "toAccountId" text,
    note text,
    "clientKey" text,
    "requestedById" text NOT NULL,
    "businessDate" date NOT NULL,
    "submittedAt" timestamp(3) without time zone,
    "completedAt" timestamp(3) without time zone,
    "failedAt" timestamp(3) without time zone,
    "failureCode" text,
    "failureReason" text,
    "lastCheckedAt" timestamp(3) without time zone,
    "ledgerEntryId" text,
    "feeExpenseId" text,
    "attentionAt" timestamp(3) without time zone,
    "attentionNote" text,
    "reconciledAt" timestamp(3) without time zone,
    "reconciledById" text,
    "reconciledNote" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

ALTER TABLE ONLY public.actual_shifts
    ADD CONSTRAINT actual_shifts_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.amenities
    ADD CONSTRAINT amenities_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.amenity_translations
    ADD CONSTRAINT amenity_translations_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.asset_movements
    ADD CONSTRAINT asset_movements_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT assets_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.booking_groups
    ADD CONSTRAINT booking_groups_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.booking_qr_codes
    ADD CONSTRAINT booking_qr_codes_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.booking_qr_events
    ADD CONSTRAINT booking_qr_events_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.booking_request_events
    ADD CONSTRAINT booking_request_events_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.booking_requests
    ADD CONSTRAINT booking_requests_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.booking_sources
    ADD CONSTRAINT booking_sources_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.cash_counts
    ADD CONSTRAINT cash_counts_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.cash_handover_events
    ADD CONSTRAINT cash_handover_events_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.cash_handovers
    ADD CONSTRAINT cash_handovers_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.contact_messages
    ADD CONSTRAINT contact_messages_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.corporate_customers
    ADD CONSTRAINT corporate_customers_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.daily_lists
    ADD CONSTRAINT daily_lists_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.daily_report_versions
    ADD CONSTRAINT daily_report_versions_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.daily_reports
    ADD CONSTRAINT daily_reports_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.dining_seats
    ADD CONSTRAINT dining_seats_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.dining_session_events
    ADD CONSTRAINT dining_session_events_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.dining_session_members
    ADD CONSTRAINT dining_session_members_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.dining_sessions
    ADD CONSTRAINT dining_sessions_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.expense_approvals
    ADD CONSTRAINT expense_approvals_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.expense_categories
    ADD CONSTRAINT expense_categories_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.expense_items
    ADD CONSTRAINT expense_items_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.guest_messages
    ADD CONSTRAINT guest_messages_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.guests
    ADD CONSTRAINT guests_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.hotel_service_translations
    ADD CONSTRAINT hotel_service_translations_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.hotel_services
    ADD CONSTRAINT hotel_services_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.hotel_settings
    ADD CONSTRAINT hotel_settings_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.inventory_categories
    ADD CONSTRAINT inventory_categories_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.inventory_departments
    ADD CONSTRAINT inventory_departments_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.inventory_items
    ADD CONSTRAINT inventory_items_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.inventory_movements
    ADD CONSTRAINT inventory_movements_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.invoice_items
    ADD CONSTRAINT invoice_items_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.ledger_entries
    ADD CONSTRAINT ledger_entries_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.media_assets
    ADD CONSTRAINT media_assets_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.menu_categories
    ADD CONSTRAINT menu_categories_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.menu_category_translations
    ADD CONSTRAINT menu_category_translations_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.menu_item_translations
    ADD CONSTRAINT menu_item_translations_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.menu_items
    ADD CONSTRAINT menu_items_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.mobile_payments
    ADD CONSTRAINT mobile_payments_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.money_accounts
    ADD CONSTRAINT money_accounts_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.notification_deliveries
    ADD CONSTRAINT notification_deliveries_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.payment_corrections
    ADD CONSTRAINT payment_corrections_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.payment_methods
    ADD CONSTRAINT payment_methods_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.price_rules
    ADD CONSTRAINT price_rules_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.promotions
    ADD CONSTRAINT promotions_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.rate_limit_buckets
    ADD CONSTRAINT rate_limit_buckets_pkey PRIMARY KEY (key);

ALTER TABLE ONLY public.recipe_lines
    ADD CONSTRAINT recipe_lines_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.reservation_charges
    ADD CONSTRAINT reservation_charges_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.reservation_guests
    ADD CONSTRAINT reservation_guests_pkey PRIMARY KEY ("reservationId", "guestId");

ALTER TABLE ONLY public.reservation_rooms
    ADD CONSTRAINT reservation_rooms_no_overlap EXCLUDE USING gist ("roomId" WITH =, tsrange("startAt", "endAt", '[)'::text) WITH &&) WHERE (((status = ANY (ARRAY['RESERVED'::public."ReservationStatus", 'CONFIRMED'::public."ReservationStatus", 'CHECKED_IN'::public."ReservationStatus"])) OR ((status = 'NO_SHOW'::public."ReservationStatus") AND ("releasedAt" IS NULL))));

ALTER TABLE ONLY public.reservation_rooms
    ADD CONSTRAINT reservation_rooms_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT reservations_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.restaurant_locations
    ADD CONSTRAINT restaurant_locations_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.restaurant_order_events
    ADD CONSTRAINT restaurant_order_events_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.restaurant_order_items
    ADD CONSTRAINT restaurant_order_items_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.restaurant_order_payments
    ADD CONSTRAINT restaurant_order_payments_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT restaurant_orders_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.revenue_categories
    ADD CONSTRAINT revenue_categories_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.revenue_transactions
    ADD CONSTRAINT revenue_transactions_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_pkey PRIMARY KEY ("roleId", "permissionId");

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.room_assignments
    ADD CONSTRAINT room_assignments_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.room_blocks
    ADD CONSTRAINT room_blocks_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.room_nights
    ADD CONSTRAINT room_nights_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.room_qr_codes
    ADD CONSTRAINT room_qr_codes_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.room_reports
    ADD CONSTRAINT room_reports_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.room_status_history
    ADD CONSTRAINT room_status_history_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.room_type_amenities
    ADD CONSTRAINT room_type_amenities_pkey PRIMARY KEY ("roomTypeId", "amenityId");

ALTER TABLE ONLY public.room_type_translations
    ADD CONSTRAINT room_type_translations_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.room_types
    ADD CONSTRAINT room_types_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.rooms
    ADD CONSTRAINT rooms_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.service_requests
    ADD CONSTRAINT service_requests_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.shift_handover_notes
    ADD CONSTRAINT shift_handover_notes_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.shift_report_versions
    ADD CONSTRAINT shift_report_versions_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.shift_reports
    ADD CONSTRAINT shift_reports_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.shift_schedules
    ADD CONSTRAINT shift_schedules_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.site_content
    ADD CONSTRAINT site_content_pkey PRIMARY KEY (key);

ALTER TABLE ONLY public.spin_prizes
    ADD CONSTRAINT spin_prizes_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.spin_qr_codes
    ADD CONSTRAINT spin_qr_codes_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.spin_results
    ADD CONSTRAINT spin_results_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.spin_sessions
    ADD CONSTRAINT spin_sessions_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.staff_reports
    ADD CONSTRAINT staff_reports_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.stock_deliveries
    ADD CONSTRAINT stock_deliveries_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.stock_delivery_lines
    ADD CONSTRAINT stock_delivery_lines_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.stock_documents
    ADD CONSTRAINT stock_documents_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.stock_quote_lines
    ADD CONSTRAINT stock_quote_lines_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.stock_quotes
    ADD CONSTRAINT stock_quotes_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.stock_request_events
    ADD CONSTRAINT stock_request_events_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.stock_request_items
    ADD CONSTRAINT stock_request_items_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.stock_requests
    ADD CONSTRAINT stock_requests_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.stored_files
    ADD CONSTRAINT stored_files_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.supplier_invoices
    ADD CONSTRAINT supplier_invoices_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.supplier_payments
    ADD CONSTRAINT supplier_payments_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT suppliers_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.system_events
    ADD CONSTRAINT system_events_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.table_moves
    ADD CONSTRAINT table_moves_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.table_reservations
    ADD CONSTRAINT table_reservations_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.thank_you_notes
    ADD CONSTRAINT thank_you_notes_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.transport_service_option_translations
    ADD CONSTRAINT transport_service_option_translations_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.transport_service_options
    ADD CONSTRAINT transport_service_options_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.transport_service_translations
    ADD CONSTRAINT transport_service_translations_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.transport_services
    ADD CONSTRAINT transport_services_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.transport_trips
    ADD CONSTRAINT transport_trips_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.vehicles
    ADD CONSTRAINT vehicles_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.waiter_assignments
    ADD CONSTRAINT waiter_assignments_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.withdrawals
    ADD CONSTRAINT withdrawals_pkey PRIMARY KEY (id);

CREATE INDEX "actual_shifts_businessDate_idx" ON public.actual_shifts USING btree ("businessDate");

CREATE INDEX "actual_shifts_department_endedAt_idx" ON public.actual_shifts USING btree (department, "endedAt");

CREATE UNIQUE INDEX actual_shifts_one_open_per_person ON public.actual_shifts USING btree ("userId") WHERE ("endedAt" IS NULL);

CREATE INDEX "actual_shifts_userId_idx" ON public.actual_shifts USING btree ("userId");

CREATE INDEX "actual_shifts_userId_startedAt_idx" ON public.actual_shifts USING btree ("userId", "startedAt");

CREATE UNIQUE INDEX amenities_code_key ON public.amenities USING btree (code);

CREATE UNIQUE INDEX "amenity_translations_parentId_locale_key" ON public.amenity_translations USING btree ("parentId", locale);

CREATE INDEX "asset_movements_assetId_at_idx" ON public.asset_movements USING btree ("assetId", at);

CREATE INDEX asset_movements_at_idx ON public.asset_movements USING btree (at);

CREATE INDEX assets_category_idx ON public.assets USING btree (category);

CREATE UNIQUE INDEX assets_code_key ON public.assets USING btree (code);

CREATE INDEX assets_status_idx ON public.assets USING btree (status);

CREATE INDEX audit_logs_action_idx ON public.audit_logs USING btree (action);

CREATE INDEX "audit_logs_actorType_createdAt_idx" ON public.audit_logs USING btree ("actorType", "createdAt");

CREATE INDEX "audit_logs_businessDate_idx" ON public.audit_logs USING btree ("businessDate");

CREATE INDEX "audit_logs_entityType_entityId_idx" ON public.audit_logs USING btree ("entityType", "entityId");

CREATE INDEX "audit_logs_userId_createdAt_idx" ON public.audit_logs USING btree ("userId", "createdAt");

CREATE INDEX "booking_groups_arrivalDate_idx" ON public.booking_groups USING btree ("arrivalDate");

CREATE INDEX "booking_groups_corporateCustomerId_idx" ON public.booking_groups USING btree ("corporateCustomerId");

CREATE INDEX booking_groups_name_idx ON public.booking_groups USING btree (name);

CREATE UNIQUE INDEX booking_groups_reference_key ON public.booking_groups USING btree (reference);

CREATE UNIQUE INDEX booking_qr_codes_token_key ON public.booking_qr_codes USING btree (token);

CREATE INDEX "booking_qr_events_createdAt_idx" ON public.booking_qr_events USING btree ("createdAt");

CREATE INDEX "booking_qr_events_qrId_type_createdAt_idx" ON public.booking_qr_events USING btree ("qrId", type, "createdAt");

CREATE INDEX "booking_request_events_requestId_createdAt_idx" ON public.booking_request_events USING btree ("requestId", "createdAt");

CREATE INDEX "booking_requests_businessDate_idx" ON public.booking_requests USING btree ("businessDate");

CREATE INDEX "booking_requests_checkInDate_idx" ON public.booking_requests USING btree ("checkInDate");

CREATE UNIQUE INDEX "booking_requests_manageToken_key" ON public.booking_requests USING btree ("manageToken");

CREATE INDEX booking_requests_phone_idx ON public.booking_requests USING btree (phone);

CREATE UNIQUE INDEX booking_requests_reference_key ON public.booking_requests USING btree (reference);

CREATE UNIQUE INDEX "booking_requests_reservationId_key" ON public.booking_requests USING btree ("reservationId");

CREATE INDEX "booking_requests_status_createdAt_idx" ON public.booking_requests USING btree (status, "createdAt");

CREATE UNIQUE INDEX booking_sources_code_key ON public.booking_sources USING btree (code);

CREATE INDEX "cash_counts_accountId_businessDate_idx" ON public.cash_counts USING btree ("accountId", "businessDate");

CREATE INDEX "cash_handover_events_handoverId_createdAt_idx" ON public.cash_handover_events USING btree ("handoverId", "createdAt");

CREATE INDEX "cash_handovers_businessDate_idx" ON public.cash_handovers USING btree ("businessDate");

CREATE UNIQUE INDEX "cash_handovers_ledgerEntryId_key" ON public.cash_handovers USING btree ("ledgerEntryId");

CREATE UNIQUE INDEX cash_handovers_number_key ON public.cash_handovers USING btree (number);

CREATE UNIQUE INDEX cash_handovers_one_per_start ON public.cash_handovers USING btree ("submittedById", "periodStart") WHERE (status <> 'REJECTED'::public."CashHandoverStatus");

CREATE INDEX "cash_handovers_status_submittedAt_idx" ON public.cash_handovers USING btree (status, "submittedAt");

CREATE INDEX "cash_handovers_submittedById_periodEnd_idx" ON public.cash_handovers USING btree ("submittedById", "periodEnd");

CREATE INDEX "contact_messages_createdAt_idx" ON public.contact_messages USING btree ("createdAt");

CREATE INDEX "corporate_customers_companyName_idx" ON public.corporate_customers USING btree ("companyName");

CREATE INDEX "daily_lists_businessDate_idx" ON public.daily_lists USING btree ("businessDate");

CREATE UNIQUE INDEX "daily_lists_kind_businessDate_copyNo_key" ON public.daily_lists USING btree (kind, "businessDate", "copyNo");

CREATE UNIQUE INDEX "daily_report_versions_dailyReportId_version_key" ON public.daily_report_versions USING btree ("dailyReportId", version);

CREATE UNIQUE INDEX "daily_reports_businessDate_key" ON public.daily_reports USING btree ("businessDate");

CREATE UNIQUE INDEX "daily_reports_shareToken_key" ON public.daily_reports USING btree ("shareToken");

CREATE INDEX "dining_seats_memberId_idx" ON public.dining_seats USING btree ("memberId");

CREATE UNIQUE INDEX "dining_seats_tokenHash_key" ON public.dining_seats USING btree ("tokenHash");

CREATE INDEX "dining_session_events_sessionId_at_idx" ON public.dining_session_events USING btree ("sessionId", at);

CREATE INDEX "dining_session_members_guestId_idx" ON public.dining_session_members USING btree ("guestId");

CREATE UNIQUE INDEX "dining_session_members_sessionId_guestId_key" ON public.dining_session_members USING btree ("sessionId", "guestId");

CREATE INDEX "dining_sessions_businessDate_idx" ON public.dining_sessions USING btree ("businessDate");

CREATE INDEX "dining_sessions_guestId_idx" ON public.dining_sessions USING btree ("guestId");

CREATE INDEX "dining_sessions_locationId_startedAt_idx" ON public.dining_sessions USING btree ("locationId", "startedAt");

CREATE UNIQUE INDEX dining_sessions_number_key ON public.dining_sessions USING btree (number);

CREATE UNIQUE INDEX "dining_sessions_openAtId_key" ON public.dining_sessions USING btree ("openAtId");

CREATE INDEX dining_sessions_status_idx ON public.dining_sessions USING btree (status);

CREATE UNIQUE INDEX "dining_sessions_tableReservationId_key" ON public.dining_sessions USING btree ("tableReservationId");

CREATE INDEX "expense_approvals_expenseId_idx" ON public.expense_approvals USING btree ("expenseId");

CREATE UNIQUE INDEX expense_categories_code_key ON public.expense_categories USING btree (code);

CREATE UNIQUE INDEX "expense_items_categoryId_name_key" ON public.expense_items USING btree ("categoryId", name);

CREATE INDEX "expense_items_isActive_idx" ON public.expense_items USING btree ("isActive");

CREATE INDEX "expenses_businessDate_idx" ON public.expenses USING btree ("businessDate");

CREATE INDEX "expenses_categoryId_businessDate_idx" ON public.expenses USING btree ("categoryId", "businessDate");

CREATE INDEX "expenses_createdById_createdAt_idx" ON public.expenses USING btree ("createdById", "createdAt");

CREATE UNIQUE INDEX expenses_number_key ON public.expenses USING btree (number);

CREATE UNIQUE INDEX "expenses_receiptFileId_key" ON public.expenses USING btree ("receiptFileId");

CREATE INDEX expenses_status_idx ON public.expenses USING btree (status);

CREATE INDEX "guest_messages_guestId_createdAt_idx" ON public.guest_messages USING btree ("guestId", "createdAt");

CREATE INDEX "guest_messages_reservationId_idx" ON public.guest_messages USING btree ("reservationId");

CREATE INDEX guests_email_idx ON public.guests USING btree (email);

CREATE INDEX "guests_fullName_idx" ON public.guests USING btree ("fullName");

CREATE INDEX guests_phone_idx ON public.guests USING btree (phone);

CREATE UNIQUE INDEX guests_reference_key ON public.guests USING btree (reference);

CREATE UNIQUE INDEX "hotel_service_translations_parentId_locale_key" ON public.hotel_service_translations USING btree ("parentId", locale);

CREATE UNIQUE INDEX hotel_services_code_key ON public.hotel_services USING btree (code);

CREATE UNIQUE INDEX inventory_categories_name_key ON public.inventory_categories USING btree (name);

CREATE UNIQUE INDEX inventory_departments_code_key ON public.inventory_departments USING btree (code);

CREATE UNIQUE INDEX inventory_departments_name_key ON public.inventory_departments USING btree (name);

CREATE INDEX "inventory_items_categoryId_idx" ON public.inventory_items USING btree ("categoryId");

CREATE UNIQUE INDEX "inventory_items_departmentId_name_key" ON public.inventory_items USING btree ("departmentId", name);

CREATE UNIQUE INDEX inventory_items_sku_key ON public.inventory_items USING btree (sku);

CREATE INDEX "inventory_movements_itemId_recordedAt_idx" ON public.inventory_movements USING btree ("itemId", "recordedAt");

CREATE INDEX "inventory_movements_orderId_idx" ON public.inventory_movements USING btree ("orderId");

CREATE INDEX "inventory_movements_recordedAt_idx" ON public.inventory_movements USING btree ("recordedAt");

CREATE INDEX inventory_movements_status_kind_idx ON public.inventory_movements USING btree (status, kind);

CREATE INDEX "invoice_items_invoiceId_idx" ON public.invoice_items USING btree ("invoiceId");

CREATE INDEX "invoice_items_reservationId_idx" ON public.invoice_items USING btree ("reservationId");

CREATE INDEX "invoices_corporateCustomerId_idx" ON public.invoices USING btree ("corporateCustomerId");

CREATE INDEX "invoices_dueDate_idx" ON public.invoices USING btree ("dueDate");

CREATE INDEX "invoices_groupId_idx" ON public.invoices USING btree ("groupId");

CREATE UNIQUE INDEX invoices_number_key ON public.invoices USING btree (number);

CREATE INDEX invoices_status_idx ON public.invoices USING btree (status);

CREATE UNIQUE INDEX "invoices_verifyToken_key" ON public.invoices USING btree ("verifyToken");

CREATE INDEX "ledger_entries_accountId_businessDate_idx" ON public.ledger_entries USING btree ("accountId", "businessDate");

CREATE UNIQUE INDEX "ledger_entries_attachmentFileId_key" ON public.ledger_entries USING btree ("attachmentFileId");

CREATE INDEX "ledger_entries_businessDate_idx" ON public.ledger_entries USING btree ("businessDate");

CREATE UNIQUE INDEX "ledger_entries_cashCountId_key" ON public.ledger_entries USING btree ("cashCountId");

CREATE UNIQUE INDEX ledger_entries_number_key ON public.ledger_entries USING btree (number);

CREATE INDEX "media_assets_category_isActive_sortOrder_idx" ON public.media_assets USING btree (category, "isActive", "sortOrder");

CREATE UNIQUE INDEX "media_assets_fileId_key" ON public.media_assets USING btree ("fileId");

CREATE INDEX "media_assets_roomTypeId_sortOrder_idx" ON public.media_assets USING btree ("roomTypeId", "sortOrder");

CREATE UNIQUE INDEX menu_categories_slug_key ON public.menu_categories USING btree (slug);

CREATE UNIQUE INDEX "menu_category_translations_parentId_locale_key" ON public.menu_category_translations USING btree ("parentId", locale);

CREATE UNIQUE INDEX "menu_item_translations_parentId_locale_key" ON public.menu_item_translations USING btree ("parentId", locale);

CREATE INDEX "menu_items_categoryId_sortOrder_idx" ON public.menu_items USING btree ("categoryId", "sortOrder");

CREATE INDEX "mobile_payments_attentionAt_resolvedAt_idx" ON public.mobile_payments USING btree ("attentionAt", "resolvedAt");

CREATE UNIQUE INDEX "mobile_payments_clientKey_key" ON public.mobile_payments USING btree ("clientKey");

CREATE UNIQUE INDEX "mobile_payments_depositId_key" ON public.mobile_payments USING btree ("depositId");

CREATE UNIQUE INDEX "mobile_payments_paymentId_key" ON public.mobile_payments USING btree ("paymentId");

CREATE UNIQUE INDEX "mobile_payments_publicToken_key" ON public.mobile_payments USING btree ("publicToken");

CREATE INDEX "mobile_payments_reservationId_idx" ON public.mobile_payments USING btree ("reservationId");

CREATE INDEX "mobile_payments_status_createdAt_idx" ON public.mobile_payments USING btree (status, "createdAt");

CREATE INDEX "mobile_payments_targetKey_status_idx" ON public.mobile_payments USING btree ("targetKey", status);

CREATE UNIQUE INDEX money_accounts_code_key ON public.money_accounts USING btree (code);

CREATE INDEX "notification_deliveries_dailyReportId_idx" ON public.notification_deliveries USING btree ("dailyReportId");

CREATE UNIQUE INDEX "notification_deliveries_dailyReportId_recipient_channel_pur_key" ON public.notification_deliveries USING btree ("dailyReportId", recipient, channel, purpose);

CREATE INDEX "notification_deliveries_shiftReportId_idx" ON public.notification_deliveries USING btree ("shiftReportId");

CREATE UNIQUE INDEX "notification_deliveries_shiftReportId_recipient_channel_key" ON public.notification_deliveries USING btree ("shiftReportId", recipient, channel);

CREATE UNIQUE INDEX "notification_deliveries_staffReportId_recipient_channel_key" ON public.notification_deliveries USING btree ("staffReportId", recipient, channel);

CREATE INDEX notification_deliveries_status_idx ON public.notification_deliveries USING btree (status);

CREATE INDEX "payment_corrections_businessDate_idx" ON public.payment_corrections USING btree ("businessDate");

CREATE INDEX "payment_corrections_paymentId_idx" ON public.payment_corrections USING btree ("paymentId");

CREATE UNIQUE INDEX payment_methods_code_key ON public.payment_methods USING btree (code);

CREATE INDEX "payments_accountId_businessDate_idx" ON public.payments USING btree ("accountId", "businessDate");

CREATE INDEX "payments_businessDate_idx" ON public.payments USING btree ("businessDate");

CREATE INDEX "payments_corporateCustomerId_idx" ON public.payments USING btree ("corporateCustomerId");

CREATE INDEX "payments_creditedToId_creditedAt_idx" ON public.payments USING btree ("creditedToId", "creditedAt");

CREATE INDEX "payments_invoiceId_idx" ON public.payments USING btree ("invoiceId");

CREATE INDEX "payments_recordedById_createdAt_idx" ON public.payments USING btree ("recordedById", "createdAt");

CREATE INDEX "payments_reservationId_idx" ON public.payments USING btree ("reservationId");

CREATE INDEX "payments_reversalBusinessDate_idx" ON public.payments USING btree ("reversalBusinessDate");

CREATE UNIQUE INDEX permissions_code_key ON public.permissions USING btree (code);

CREATE INDEX "price_rules_isActive_startDate_endDate_idx" ON public.price_rules USING btree ("isActive", "startDate", "endDate");

CREATE INDEX "promotions_isActive_startDate_endDate_idx" ON public.promotions USING btree ("isActive", "startDate", "endDate");

CREATE INDEX "recipe_lines_itemId_idx" ON public.recipe_lines USING btree ("itemId");

CREATE UNIQUE INDEX "recipe_lines_menuItemId_itemId_key" ON public.recipe_lines USING btree ("menuItemId", "itemId");

CREATE INDEX "reservation_charges_businessDate_idx" ON public.reservation_charges USING btree ("businessDate");

CREATE INDEX "reservation_charges_reservationId_idx" ON public.reservation_charges USING btree ("reservationId");

CREATE INDEX "reservation_rooms_reservationId_idx" ON public.reservation_rooms USING btree ("reservationId");

CREATE INDEX "reservation_rooms_roomId_startAt_idx" ON public.reservation_rooms USING btree ("roomId", "startAt");

CREATE INDEX reservation_rooms_status_idx ON public.reservation_rooms USING btree (status);

CREATE INDEX "reservations_arrivalDate_idx" ON public.reservations USING btree ("arrivalDate");

CREATE INDEX "reservations_bookingQrId_idx" ON public.reservations USING btree ("bookingQrId");

CREATE INDEX "reservations_businessDate_idx" ON public.reservations USING btree ("businessDate");

CREATE INDEX "reservations_corporateCustomerId_idx" ON public.reservations USING btree ("corporateCustomerId");

CREATE INDEX "reservations_departureDate_idx" ON public.reservations USING btree ("departureDate");

CREATE INDEX "reservations_groupId_idx" ON public.reservations USING btree ("groupId");

CREATE INDEX "reservations_guestId_idx" ON public.reservations USING btree ("guestId");

CREATE UNIQUE INDEX "reservations_guestToken_key" ON public.reservations USING btree ("guestToken");

CREATE INDEX "reservations_kind_arrivalDate_idx" ON public.reservations USING btree (kind, "arrivalDate");

CREATE UNIQUE INDEX "reservations_manageToken_key" ON public.reservations USING btree ("manageToken");

CREATE UNIQUE INDEX reservations_reference_key ON public.reservations USING btree (reference);

CREATE INDEX "reservations_sourceId_idx" ON public.reservations USING btree ("sourceId");

CREATE INDEX reservations_status_idx ON public.reservations USING btree (status);

CREATE UNIQUE INDEX restaurant_locations_kind_area_number_key ON public.restaurant_locations USING btree (kind, area, number);

CREATE UNIQUE INDEX "restaurant_locations_qrToken_key" ON public.restaurant_locations USING btree ("qrToken");

CREATE INDEX "restaurant_order_events_byId_at_idx" ON public.restaurant_order_events USING btree ("byId", at);

CREATE INDEX "restaurant_order_events_orderId_at_idx" ON public.restaurant_order_events USING btree ("orderId", at);

CREATE INDEX "restaurant_order_items_orderId_idx" ON public.restaurant_order_items USING btree ("orderId");

CREATE INDEX "restaurant_order_payments_collectedById_collectedAt_idx" ON public.restaurant_order_payments USING btree ("collectedById", "collectedAt");

CREATE INDEX "restaurant_order_payments_orderId_idx" ON public.restaurant_order_payments USING btree ("orderId");

CREATE INDEX "restaurant_order_payments_status_confirmedAt_idx" ON public.restaurant_order_payments USING btree (status, "confirmedAt");

CREATE INDEX "restaurant_orders_businessDate_status_idx" ON public.restaurant_orders USING btree ("businessDate", status);

CREATE UNIQUE INDEX "restaurant_orders_clientKey_key" ON public.restaurant_orders USING btree ("clientKey");

CREATE INDEX "restaurant_orders_guestId_idx" ON public.restaurant_orders USING btree ("guestId");

CREATE INDEX "restaurant_orders_locationId_status_idx" ON public.restaurant_orders USING btree ("locationId", status);

CREATE UNIQUE INDEX restaurant_orders_number_key ON public.restaurant_orders USING btree (number);

CREATE UNIQUE INDEX "restaurant_orders_paymentProofFileId_key" ON public.restaurant_orders USING btree ("paymentProofFileId");

CREATE INDEX "restaurant_orders_paymentStatus_idx" ON public.restaurant_orders USING btree ("paymentStatus");

CREATE INDEX "restaurant_orders_reservationId_idx" ON public.restaurant_orders USING btree ("reservationId");

CREATE INDEX "restaurant_orders_sessionId_idx" ON public.restaurant_orders USING btree ("sessionId");

CREATE UNIQUE INDEX "restaurant_orders_trackToken_key" ON public.restaurant_orders USING btree ("trackToken");

CREATE UNIQUE INDEX revenue_categories_code_key ON public.revenue_categories USING btree (code);

CREATE INDEX "revenue_transactions_businessDate_kind_idx" ON public.revenue_transactions USING btree ("businessDate", kind);

CREATE INDEX "revenue_transactions_recordedById_createdAt_idx" ON public.revenue_transactions USING btree ("recordedById", "createdAt");

CREATE UNIQUE INDEX roles_code_key ON public.roles USING btree (code);

CREATE INDEX "room_assignments_reservationRoomId_idx" ON public.room_assignments USING btree ("reservationRoomId");

CREATE INDEX "room_blocks_roomId_startDate_idx" ON public.room_blocks USING btree ("roomId", "startDate");

CREATE INDEX "room_nights_businessDate_idx" ON public.room_nights USING btree ("businessDate");

CREATE UNIQUE INDEX "room_nights_reservationRoomId_businessDate_key" ON public.room_nights USING btree ("reservationRoomId", "businessDate");

CREATE INDEX "room_nights_roomTypeId_businessDate_idx" ON public.room_nights USING btree ("roomTypeId", "businessDate");

CREATE INDEX "room_nights_sourceId_businessDate_idx" ON public.room_nights USING btree ("sourceId", "businessDate");

CREATE UNIQUE INDEX "room_qr_codes_roomId_key" ON public.room_qr_codes USING btree ("roomId");

CREATE UNIQUE INDEX room_qr_codes_token_key ON public.room_qr_codes USING btree (token);

CREATE UNIQUE INDEX "room_reports_businessDate_key" ON public.room_reports USING btree ("businessDate");

CREATE UNIQUE INDEX "room_reports_shareToken_key" ON public.room_reports USING btree ("shareToken");

CREATE INDEX "room_status_history_roomId_changedAt_idx" ON public.room_status_history USING btree ("roomId", "changedAt");

CREATE UNIQUE INDEX "room_type_translations_parentId_locale_key" ON public.room_type_translations USING btree ("parentId", locale);

CREATE UNIQUE INDEX room_types_code_key ON public.room_types USING btree (code);

CREATE UNIQUE INDEX room_types_slug_key ON public.room_types USING btree (slug);

CREATE UNIQUE INDEX rooms_number_key ON public.rooms USING btree (number);

CREATE INDEX "rooms_roomTypeId_idx" ON public.rooms USING btree ("roomTypeId");

CREATE INDEX rooms_status_idx ON public.rooms USING btree (status);

CREATE INDEX "service_requests_assignedToId_status_idx" ON public.service_requests USING btree ("assignedToId", status);

CREATE UNIQUE INDEX "service_requests_clientKey_key" ON public.service_requests USING btree ("clientKey");

CREATE INDEX "service_requests_orderId_idx" ON public.service_requests USING btree ("orderId");

CREATE INDEX "service_requests_reservationId_idx" ON public.service_requests USING btree ("reservationId");

CREATE INDEX service_requests_status_idx ON public.service_requests USING btree (status);

CREATE INDEX "sessions_expiresAt_idx" ON public.sessions USING btree ("expiresAt");

CREATE UNIQUE INDEX "sessions_tokenHash_key" ON public.sessions USING btree ("tokenHash");

CREATE INDEX "sessions_userId_idx" ON public.sessions USING btree ("userId");

CREATE INDEX "shift_handover_notes_businessDate_idx" ON public.shift_handover_notes USING btree ("businessDate");

CREATE UNIQUE INDEX "shift_report_versions_shiftReportId_version_key" ON public.shift_report_versions USING btree ("shiftReportId", version);

CREATE UNIQUE INDEX "shift_reports_shareToken_key" ON public.shift_reports USING btree ("shareToken");

CREATE UNIQUE INDEX "shift_reports_shiftId_key" ON public.shift_reports USING btree ("shiftId");

CREATE UNIQUE INDEX "shift_schedules_businessDate_key" ON public.shift_schedules USING btree ("businessDate");

CREATE UNIQUE INDEX "spin_prizes_menuItemId_key" ON public.spin_prizes USING btree ("menuItemId");

CREATE UNIQUE INDEX "spin_qr_codes_roomId_key" ON public.spin_qr_codes USING btree ("roomId");

CREATE UNIQUE INDEX spin_qr_codes_token_key ON public.spin_qr_codes USING btree (token);

CREATE UNIQUE INDEX "spin_results_clientKey_key" ON public.spin_results USING btree ("clientKey");

CREATE INDEX "spin_results_createdAt_idx" ON public.spin_results USING btree ("createdAt");

CREATE UNIQUE INDEX spin_results_one_bonus_spin ON public.spin_results USING btree ("sessionId") WHERE bonus;

CREATE UNIQUE INDEX spin_results_one_free_spin ON public.spin_results USING btree ("sessionId") WHERE (kind = 'FREE_SPIN'::text);

CREATE INDEX "spin_results_orderId_idx" ON public.spin_results USING btree ("orderId");

CREATE UNIQUE INDEX "spin_results_sessionId_prizeNumber_key" ON public.spin_results USING btree ("sessionId", "prizeNumber");

CREATE UNIQUE INDEX "spin_results_sessionId_spinNumber_key" ON public.spin_results USING btree ("sessionId", "spinNumber");

CREATE INDEX "spin_sessions_createdAt_idx" ON public.spin_sessions USING btree ("createdAt");

CREATE INDEX "spin_sessions_reservationId_idx" ON public.spin_sessions USING btree ("reservationId");

CREATE UNIQUE INDEX "spin_sessions_reservationRoomId_key" ON public.spin_sessions USING btree ("reservationRoomId");

CREATE UNIQUE INDEX staff_reports_key_key ON public.staff_reports USING btree (key);

CREATE INDEX "staff_reports_kind_fromDate_idx" ON public.staff_reports USING btree (kind, "fromDate");

CREATE UNIQUE INDEX "staff_reports_shareToken_key" ON public.staff_reports USING btree ("shareToken");

CREATE INDEX "staff_reports_userId_kind_fromDate_idx" ON public.staff_reports USING btree ("userId", kind, "fromDate");

CREATE INDEX "stock_deliveries_requestId_receivedAt_idx" ON public.stock_deliveries USING btree ("requestId", "receivedAt");

CREATE INDEX "stock_delivery_lines_deliveryId_idx" ON public.stock_delivery_lines USING btree ("deliveryId");

CREATE UNIQUE INDEX "stock_delivery_lines_movementId_key" ON public.stock_delivery_lines USING btree ("movementId");

CREATE UNIQUE INDEX "stock_documents_fileId_key" ON public.stock_documents USING btree ("fileId");

CREATE INDEX "stock_documents_requestId_kind_idx" ON public.stock_documents USING btree ("requestId", kind);

CREATE UNIQUE INDEX "stock_quote_lines_quoteId_itemId_key" ON public.stock_quote_lines USING btree ("quoteId", "itemId");

CREATE INDEX "stock_quotes_requestId_idx" ON public.stock_quotes USING btree ("requestId");

CREATE INDEX "stock_request_events_requestId_at_idx" ON public.stock_request_events USING btree ("requestId", at);

CREATE INDEX "stock_request_items_inventoryItemId_idx" ON public.stock_request_items USING btree ("inventoryItemId");

CREATE UNIQUE INDEX "stock_request_items_movementId_key" ON public.stock_request_items USING btree ("movementId");

CREATE INDEX "stock_request_items_requestId_idx" ON public.stock_request_items USING btree ("requestId");

CREATE UNIQUE INDEX "stock_requests_chosenQuoteId_key" ON public.stock_requests USING btree ("chosenQuoteId");

CREATE UNIQUE INDEX "stock_requests_clientKey_key" ON public.stock_requests USING btree ("clientKey");

CREATE INDEX "stock_requests_departmentId_idx" ON public.stock_requests USING btree ("departmentId");

CREATE UNIQUE INDEX "stock_requests_expenseId_key" ON public.stock_requests USING btree ("expenseId");

CREATE UNIQUE INDEX stock_requests_number_key ON public.stock_requests USING btree (number);

CREATE UNIQUE INDEX "stock_requests_orderNumber_key" ON public.stock_requests USING btree ("orderNumber");

CREATE UNIQUE INDEX "stock_requests_purchaseNumber_key" ON public.stock_requests USING btree ("purchaseNumber");

CREATE UNIQUE INDEX "stock_requests_receiptFileId_key" ON public.stock_requests USING btree ("receiptFileId");

CREATE INDEX "stock_requests_status_createdAt_idx" ON public.stock_requests USING btree (status, "createdAt");

CREATE UNIQUE INDEX "supplier_invoices_requestId_number_key" ON public.supplier_invoices USING btree ("requestId", number);

CREATE INDEX supplier_invoices_status_idx ON public.supplier_invoices USING btree (status);

CREATE UNIQUE INDEX "supplier_payments_clientKey_key" ON public.supplier_payments USING btree ("clientKey");

CREATE UNIQUE INDEX "supplier_payments_expenseId_key" ON public.supplier_payments USING btree ("expenseId");

CREATE INDEX "supplier_payments_invoiceId_idx" ON public.supplier_payments USING btree ("invoiceId");

CREATE UNIQUE INDEX suppliers_name_key ON public.suppliers USING btree (name);

CREATE INDEX system_events_fingerprint_idx ON public.system_events USING btree (fingerprint);

CREATE INDEX "system_events_kind_lastSeenAt_idx" ON public.system_events USING btree (kind, "lastSeenAt");

CREATE INDEX "table_moves_sessionId_idx" ON public.table_moves USING btree ("sessionId");

CREATE INDEX "table_moves_tableReservationId_idx" ON public.table_moves USING btree ("tableReservationId");

CREATE INDEX table_reservations_date_status_idx ON public.table_reservations USING btree (date, status);

CREATE INDEX "table_reservations_guestId_idx" ON public.table_reservations USING btree ("guestId");

CREATE INDEX "table_reservations_locationId_reservedFor_idx" ON public.table_reservations USING btree ("locationId", "reservedFor");

CREATE INDEX "table_reservations_partyId_idx" ON public.table_reservations USING btree ("partyId");

CREATE UNIQUE INDEX table_reservations_reference_key ON public.table_reservations USING btree (reference);

CREATE UNIQUE INDEX "thank_you_notes_reservationId_version_key" ON public.thank_you_notes USING btree ("reservationId", version);

CREATE UNIQUE INDEX thank_you_notes_token_key ON public.thank_you_notes USING btree (token);

CREATE UNIQUE INDEX "transport_service_option_translations_parentId_locale_key" ON public.transport_service_option_translations USING btree ("parentId", locale);

CREATE INDEX "transport_service_options_serviceId_idx" ON public.transport_service_options USING btree ("serviceId");

CREATE UNIQUE INDEX "transport_service_translations_parentId_locale_key" ON public.transport_service_translations USING btree ("parentId", locale);

CREATE UNIQUE INDEX transport_services_code_key ON public.transport_services USING btree (code);

CREATE INDEX "transport_trips_driverId_pickupAt_idx" ON public.transport_trips USING btree ("driverId", "pickupAt");

CREATE UNIQUE INDEX "transport_trips_payToken_key" ON public.transport_trips USING btree ("payToken");

CREATE INDEX "transport_trips_pickupAt_idx" ON public.transport_trips USING btree ("pickupAt");

CREATE UNIQUE INDEX transport_trips_reference_key ON public.transport_trips USING btree (reference);

CREATE INDEX transport_trips_status_idx ON public.transport_trips USING btree (status);

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);

CREATE UNIQUE INDEX "users_staffCode_key" ON public.users USING btree ("staffCode");

CREATE UNIQUE INDEX "vehicles_plateNumber_key" ON public.vehicles USING btree ("plateNumber");

CREATE INDEX "waiter_assignments_fromUserId_at_idx" ON public.waiter_assignments USING btree ("fromUserId", at);

CREATE INDEX "waiter_assignments_locationId_at_idx" ON public.waiter_assignments USING btree ("locationId", at);

CREATE INDEX "waiter_assignments_orderId_at_idx" ON public.waiter_assignments USING btree ("orderId", at);

CREATE INDEX "waiter_assignments_toUserId_at_idx" ON public.waiter_assignments USING btree ("toUserId", at);

CREATE INDEX "withdrawals_businessDate_idx" ON public.withdrawals USING btree ("businessDate");

CREATE UNIQUE INDEX "withdrawals_clientKey_key" ON public.withdrawals USING btree ("clientKey");

CREATE UNIQUE INDEX "withdrawals_feeExpenseId_key" ON public.withdrawals USING btree ("feeExpenseId");

CREATE UNIQUE INDEX "withdrawals_ledgerEntryId_key" ON public.withdrawals USING btree ("ledgerEntryId");

CREATE UNIQUE INDEX withdrawals_number_key ON public.withdrawals USING btree (number);

CREATE UNIQUE INDEX "withdrawals_providerId_key" ON public.withdrawals USING btree ("providerId");

CREATE INDEX "withdrawals_requestedById_createdAt_idx" ON public.withdrawals USING btree ("requestedById", "createdAt");

CREATE INDEX "withdrawals_status_createdAt_idx" ON public.withdrawals USING btree (status, "createdAt");

CREATE INDEX "withdrawals_submittedAt_idx" ON public.withdrawals USING btree ("submittedAt");

CREATE TRIGGER audit_logs_no_change BEFORE DELETE OR UPDATE ON public.audit_logs FOR EACH ROW EXECUTE FUNCTION public.audit_logs_guard();

ALTER TABLE ONLY public.actual_shifts
    ADD CONSTRAINT "actual_shifts_closedById_fkey" FOREIGN KEY ("closedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.actual_shifts
    ADD CONSTRAINT "actual_shifts_scheduleId_fkey" FOREIGN KEY ("scheduleId") REFERENCES public.shift_schedules(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.actual_shifts
    ADD CONSTRAINT "actual_shifts_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.amenity_translations
    ADD CONSTRAINT "amenity_translations_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES public.amenities(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.asset_movements
    ADD CONSTRAINT "asset_movements_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES public.assets(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.asset_movements
    ADD CONSTRAINT "asset_movements_movedById_fkey" FOREIGN KEY ("movedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT "assets_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT "assets_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES public.inventory_departments(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT "assets_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES public.suppliers(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.booking_groups
    ADD CONSTRAINT "booking_groups_contactGuestId_fkey" FOREIGN KEY ("contactGuestId") REFERENCES public.guests(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.booking_groups
    ADD CONSTRAINT "booking_groups_corporateCustomerId_fkey" FOREIGN KEY ("corporateCustomerId") REFERENCES public.corporate_customers(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.booking_groups
    ADD CONSTRAINT "booking_groups_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.booking_groups
    ADD CONSTRAINT "booking_groups_finalizedById_fkey" FOREIGN KEY ("finalizedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.booking_groups
    ADD CONSTRAINT "booking_groups_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES public.booking_sources(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.booking_qr_codes
    ADD CONSTRAINT "booking_qr_codes_generatedById_fkey" FOREIGN KEY ("generatedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.booking_qr_events
    ADD CONSTRAINT "booking_qr_events_qrId_fkey" FOREIGN KEY ("qrId") REFERENCES public.booking_qr_codes(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.booking_request_events
    ADD CONSTRAINT "booking_request_events_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.booking_request_events
    ADD CONSTRAINT "booking_request_events_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES public.booking_requests(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.booking_requests
    ADD CONSTRAINT "booking_requests_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.booking_requests
    ADD CONSTRAINT "booking_requests_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES public.guests(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.booking_requests
    ADD CONSTRAINT "booking_requests_handledById_fkey" FOREIGN KEY ("handledById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.booking_requests
    ADD CONSTRAINT "booking_requests_requestedRoomId_fkey" FOREIGN KEY ("requestedRoomId") REFERENCES public.rooms(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.booking_requests
    ADD CONSTRAINT "booking_requests_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES public.reservations(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.booking_requests
    ADD CONSTRAINT "booking_requests_roomTypeId_fkey" FOREIGN KEY ("roomTypeId") REFERENCES public.room_types(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.booking_requests
    ADD CONSTRAINT "booking_requests_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES public.booking_sources(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.cash_counts
    ADD CONSTRAINT "cash_counts_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.cash_counts
    ADD CONSTRAINT "cash_counts_countedById_fkey" FOREIGN KEY ("countedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.cash_counts
    ADD CONSTRAINT "cash_counts_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.cash_handover_events
    ADD CONSTRAINT "cash_handover_events_byId_fkey" FOREIGN KEY ("byId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.cash_handover_events
    ADD CONSTRAINT "cash_handover_events_handoverId_fkey" FOREIGN KEY ("handoverId") REFERENCES public.cash_handovers(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.cash_handovers
    ADD CONSTRAINT "cash_handovers_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.cash_handovers
    ADD CONSTRAINT "cash_handovers_ledgerEntryId_fkey" FOREIGN KEY ("ledgerEntryId") REFERENCES public.ledger_entries(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.cash_handovers
    ADD CONSTRAINT "cash_handovers_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.cash_handovers
    ADD CONSTRAINT "cash_handovers_shiftId_fkey" FOREIGN KEY ("shiftId") REFERENCES public.actual_shifts(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.cash_handovers
    ADD CONSTRAINT "cash_handovers_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.cash_handovers
    ADD CONSTRAINT "cash_handovers_toAccountId_fkey" FOREIGN KEY ("toAccountId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.daily_report_versions
    ADD CONSTRAINT "daily_report_versions_dailyReportId_fkey" FOREIGN KEY ("dailyReportId") REFERENCES public.daily_reports(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.dining_seats
    ADD CONSTRAINT "dining_seats_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES public.dining_session_members(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.dining_session_events
    ADD CONSTRAINT "dining_session_events_byId_fkey" FOREIGN KEY ("byId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.dining_session_events
    ADD CONSTRAINT "dining_session_events_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES public.dining_sessions(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.dining_session_members
    ADD CONSTRAINT "dining_session_members_addedById_fkey" FOREIGN KEY ("addedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.dining_session_members
    ADD CONSTRAINT "dining_session_members_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES public.guests(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.dining_session_members
    ADD CONSTRAINT "dining_session_members_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES public.dining_sessions(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.dining_sessions
    ADD CONSTRAINT "dining_sessions_closedById_fkey" FOREIGN KEY ("closedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.dining_sessions
    ADD CONSTRAINT "dining_sessions_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES public.guests(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.dining_sessions
    ADD CONSTRAINT "dining_sessions_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES public.restaurant_locations(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.dining_sessions
    ADD CONSTRAINT "dining_sessions_openAtId_fkey" FOREIGN KEY ("openAtId") REFERENCES public.restaurant_locations(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.dining_sessions
    ADD CONSTRAINT "dining_sessions_startedById_fkey" FOREIGN KEY ("startedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.dining_sessions
    ADD CONSTRAINT "dining_sessions_tableReservationId_fkey" FOREIGN KEY ("tableReservationId") REFERENCES public.table_reservations(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.dining_sessions
    ADD CONSTRAINT "dining_sessions_waiterId_fkey" FOREIGN KEY ("waiterId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.expense_approvals
    ADD CONSTRAINT "expense_approvals_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.expense_approvals
    ADD CONSTRAINT "expense_approvals_expenseId_fkey" FOREIGN KEY ("expenseId") REFERENCES public.expenses(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.expense_items
    ADD CONSTRAINT "expense_items_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES public.expense_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT "expenses_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT "expenses_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES public.expense_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT "expenses_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT "expenses_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES public.expense_items(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT "expenses_paymentMethodId_fkey" FOREIGN KEY ("paymentMethodId") REFERENCES public.payment_methods(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT "expenses_receiptFileId_fkey" FOREIGN KEY ("receiptFileId") REFERENCES public.stored_files(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.guest_messages
    ADD CONSTRAINT "guest_messages_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES public.guests(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.guest_messages
    ADD CONSTRAINT "guest_messages_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES public.reservations(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.guest_messages
    ADD CONSTRAINT "guest_messages_restaurantOrderId_fkey" FOREIGN KEY ("restaurantOrderId") REFERENCES public.restaurant_orders(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.guest_messages
    ADD CONSTRAINT "guest_messages_sentById_fkey" FOREIGN KEY ("sentById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.guests
    ADD CONSTRAINT "guests_corporateCustomerId_fkey" FOREIGN KEY ("corporateCustomerId") REFERENCES public.corporate_customers(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.hotel_service_translations
    ADD CONSTRAINT "hotel_service_translations_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES public.hotel_services(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.hotel_settings
    ADD CONSTRAINT "hotel_settings_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.inventory_categories
    ADD CONSTRAINT "inventory_categories_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES public.inventory_departments(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.inventory_items
    ADD CONSTRAINT "inventory_items_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES public.inventory_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.inventory_items
    ADD CONSTRAINT "inventory_items_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES public.inventory_departments(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.inventory_items
    ADD CONSTRAINT "inventory_items_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES public.suppliers(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.inventory_movements
    ADD CONSTRAINT "inventory_movements_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.inventory_movements
    ADD CONSTRAINT "inventory_movements_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES public.inventory_departments(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.inventory_movements
    ADD CONSTRAINT "inventory_movements_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES public.inventory_items(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.inventory_movements
    ADD CONSTRAINT "inventory_movements_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.inventory_movements
    ADD CONSTRAINT "inventory_movements_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES public.suppliers(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.invoice_items
    ADD CONSTRAINT "invoice_items_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES public.invoices(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.invoice_items
    ADD CONSTRAINT "invoice_items_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES public.reservations(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT "invoices_corporateCustomerId_fkey" FOREIGN KEY ("corporateCustomerId") REFERENCES public.corporate_customers(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT "invoices_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT "invoices_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES public.booking_groups(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT "invoices_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES public.guests(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT "invoices_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES public.reservations(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.ledger_entries
    ADD CONSTRAINT "ledger_entries_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.ledger_entries
    ADD CONSTRAINT "ledger_entries_attachmentFileId_fkey" FOREIGN KEY ("attachmentFileId") REFERENCES public.stored_files(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.ledger_entries
    ADD CONSTRAINT "ledger_entries_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.ledger_entries
    ADD CONSTRAINT "ledger_entries_reversedById_fkey" FOREIGN KEY ("reversedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.ledger_entries
    ADD CONSTRAINT "ledger_entries_toAccountId_fkey" FOREIGN KEY ("toAccountId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.media_assets
    ADD CONSTRAINT "media_assets_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.media_assets
    ADD CONSTRAINT "media_assets_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES public.stored_files(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.media_assets
    ADD CONSTRAINT "media_assets_roomTypeId_fkey" FOREIGN KEY ("roomTypeId") REFERENCES public.room_types(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.menu_category_translations
    ADD CONSTRAINT "menu_category_translations_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES public.menu_categories(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.menu_item_translations
    ADD CONSTRAINT "menu_item_translations_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES public.menu_items(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.menu_items
    ADD CONSTRAINT "menu_items_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES public.menu_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.menu_items
    ADD CONSTRAINT "menu_items_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.menu_items
    ADD CONSTRAINT "menu_items_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES public.media_assets(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.menu_items
    ADD CONSTRAINT "menu_items_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.mobile_payments
    ADD CONSTRAINT "mobile_payments_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES public.invoices(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.mobile_payments
    ADD CONSTRAINT "mobile_payments_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.mobile_payments
    ADD CONSTRAINT "mobile_payments_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES public.reservations(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.mobile_payments
    ADD CONSTRAINT "mobile_payments_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES public.transport_trips(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.notification_deliveries
    ADD CONSTRAINT "notification_deliveries_dailyReportId_fkey" FOREIGN KEY ("dailyReportId") REFERENCES public.daily_reports(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.notification_deliveries
    ADD CONSTRAINT "notification_deliveries_shiftReportId_fkey" FOREIGN KEY ("shiftReportId") REFERENCES public.shift_reports(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.notification_deliveries
    ADD CONSTRAINT "notification_deliveries_staffReportId_fkey" FOREIGN KEY ("staffReportId") REFERENCES public.staff_reports(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.payment_corrections
    ADD CONSTRAINT "payment_corrections_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES public.payments(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.payment_methods
    ADD CONSTRAINT "payment_methods_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT "payments_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT "payments_corporateCustomerId_fkey" FOREIGN KEY ("corporateCustomerId") REFERENCES public.corporate_customers(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT "payments_creditedToId_fkey" FOREIGN KEY ("creditedToId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT "payments_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES public.invoices(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT "payments_methodId_fkey" FOREIGN KEY ("methodId") REFERENCES public.payment_methods(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT "payments_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT "payments_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES public.reservations(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT "payments_reversedById_fkey" FOREIGN KEY ("reversedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.recipe_lines
    ADD CONSTRAINT "recipe_lines_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES public.inventory_items(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.recipe_lines
    ADD CONSTRAINT "recipe_lines_menuItemId_fkey" FOREIGN KEY ("menuItemId") REFERENCES public.menu_items(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.reservation_charges
    ADD CONSTRAINT "reservation_charges_menuItemId_fkey" FOREIGN KEY ("menuItemId") REFERENCES public.menu_items(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.reservation_charges
    ADD CONSTRAINT "reservation_charges_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES public.reservations(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.reservation_charges
    ADD CONSTRAINT "reservation_charges_restaurantOrderId_fkey" FOREIGN KEY ("restaurantOrderId") REFERENCES public.restaurant_orders(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.reservation_guests
    ADD CONSTRAINT "reservation_guests_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES public.guests(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.reservation_guests
    ADD CONSTRAINT "reservation_guests_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES public.reservations(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.reservation_rooms
    ADD CONSTRAINT "reservation_rooms_checkedInById_fkey" FOREIGN KEY ("checkedInById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.reservation_rooms
    ADD CONSTRAINT "reservation_rooms_checkedOutById_fkey" FOREIGN KEY ("checkedOutById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.reservation_rooms
    ADD CONSTRAINT "reservation_rooms_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES public.reservations(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.reservation_rooms
    ADD CONSTRAINT "reservation_rooms_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES public.rooms(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.reservation_rooms
    ADD CONSTRAINT "reservation_rooms_roomTypeId_fkey" FOREIGN KEY ("roomTypeId") REFERENCES public.room_types(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT "reservations_bookingQrId_fkey" FOREIGN KEY ("bookingQrId") REFERENCES public.booking_qr_codes(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT "reservations_corporateCustomerId_fkey" FOREIGN KEY ("corporateCustomerId") REFERENCES public.corporate_customers(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT "reservations_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT "reservations_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES public.booking_groups(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT "reservations_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES public.guests(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT "reservations_leaveOwingById_fkey" FOREIGN KEY ("leaveOwingById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT "reservations_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES public.booking_sources(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.restaurant_locations
    ADD CONSTRAINT "restaurant_locations_blockedById_fkey" FOREIGN KEY ("blockedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_locations
    ADD CONSTRAINT "restaurant_locations_qrById_fkey" FOREIGN KEY ("qrById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_locations
    ADD CONSTRAINT "restaurant_locations_waiterId_fkey" FOREIGN KEY ("waiterId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_order_events
    ADD CONSTRAINT "restaurant_order_events_byId_fkey" FOREIGN KEY ("byId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_order_events
    ADD CONSTRAINT "restaurant_order_events_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES public.restaurant_orders(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.restaurant_order_items
    ADD CONSTRAINT "restaurant_order_items_addedById_fkey" FOREIGN KEY ("addedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_order_items
    ADD CONSTRAINT "restaurant_order_items_menuItemId_fkey" FOREIGN KEY ("menuItemId") REFERENCES public.menu_items(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_order_items
    ADD CONSTRAINT "restaurant_order_items_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES public.restaurant_orders(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.restaurant_order_items
    ADD CONSTRAINT "restaurant_order_items_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES public.restaurant_order_payments(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_order_payments
    ADD CONSTRAINT "restaurant_order_payments_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.restaurant_order_payments
    ADD CONSTRAINT "restaurant_order_payments_collectedById_fkey" FOREIGN KEY ("collectedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_order_payments
    ADD CONSTRAINT "restaurant_order_payments_confirmedById_fkey" FOREIGN KEY ("confirmedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_order_payments
    ADD CONSTRAINT "restaurant_order_payments_handedOverById_fkey" FOREIGN KEY ("handedOverById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_order_payments
    ADD CONSTRAINT "restaurant_order_payments_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES public.restaurant_orders(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.restaurant_order_payments
    ADD CONSTRAINT "restaurant_order_payments_paymentMethodId_fkey" FOREIGN KEY ("paymentMethodId") REFERENCES public.payment_methods(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.restaurant_order_payments
    ADD CONSTRAINT "restaurant_order_payments_reversedById_fkey" FOREIGN KEY ("reversedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT "restaurant_orders_acceptedById_fkey" FOREIGN KEY ("acceptedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT "restaurant_orders_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT "restaurant_orders_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT "restaurant_orders_cancelledById_fkey" FOREIGN KEY ("cancelledById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT "restaurant_orders_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT "restaurant_orders_customerPaidToId_fkey" FOREIGN KEY ("customerPaidToId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT "restaurant_orders_deliveredById_fkey" FOREIGN KEY ("deliveredById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT "restaurant_orders_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES public.guests(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT "restaurant_orders_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES public.restaurant_locations(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT "restaurant_orders_paymentProofFileId_fkey" FOREIGN KEY ("paymentProofFileId") REFERENCES public.stored_files(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT "restaurant_orders_readyById_fkey" FOREIGN KEY ("readyById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT "restaurant_orders_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES public.reservations(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT "restaurant_orders_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES public.dining_sessions(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.restaurant_orders
    ADD CONSTRAINT "restaurant_orders_takenById_fkey" FOREIGN KEY ("takenById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.revenue_transactions
    ADD CONSTRAINT "revenue_transactions_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.revenue_transactions
    ADD CONSTRAINT "revenue_transactions_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES public.revenue_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.revenue_transactions
    ADD CONSTRAINT "revenue_transactions_orderPaymentId_fkey" FOREIGN KEY ("orderPaymentId") REFERENCES public.restaurant_order_payments(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.revenue_transactions
    ADD CONSTRAINT "revenue_transactions_paymentMethodId_fkey" FOREIGN KEY ("paymentMethodId") REFERENCES public.payment_methods(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.revenue_transactions
    ADD CONSTRAINT "revenue_transactions_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.revenue_transactions
    ADD CONSTRAINT "revenue_transactions_restaurantOrderId_fkey" FOREIGN KEY ("restaurantOrderId") REFERENCES public.restaurant_orders(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.revenue_transactions
    ADD CONSTRAINT "revenue_transactions_transportTripId_fkey" FOREIGN KEY ("transportTripId") REFERENCES public.transport_trips(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT "role_permissions_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES public.permissions(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT "role_permissions_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES public.roles(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.room_assignments
    ADD CONSTRAINT "room_assignments_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.room_assignments
    ADD CONSTRAINT "room_assignments_fromRoomId_fkey" FOREIGN KEY ("fromRoomId") REFERENCES public.rooms(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.room_assignments
    ADD CONSTRAINT "room_assignments_reservationRoomId_fkey" FOREIGN KEY ("reservationRoomId") REFERENCES public.reservation_rooms(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.room_assignments
    ADD CONSTRAINT "room_assignments_toRoomId_fkey" FOREIGN KEY ("toRoomId") REFERENCES public.rooms(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.room_blocks
    ADD CONSTRAINT "room_blocks_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.room_blocks
    ADD CONSTRAINT "room_blocks_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES public.rooms(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.room_nights
    ADD CONSTRAINT "room_nights_reservationRoomId_fkey" FOREIGN KEY ("reservationRoomId") REFERENCES public.reservation_rooms(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.room_qr_codes
    ADD CONSTRAINT "room_qr_codes_generatedById_fkey" FOREIGN KEY ("generatedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.room_qr_codes
    ADD CONSTRAINT "room_qr_codes_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES public.rooms(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.room_status_history
    ADD CONSTRAINT "room_status_history_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.room_status_history
    ADD CONSTRAINT "room_status_history_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES public.rooms(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.room_type_amenities
    ADD CONSTRAINT "room_type_amenities_amenityId_fkey" FOREIGN KEY ("amenityId") REFERENCES public.amenities(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.room_type_amenities
    ADD CONSTRAINT "room_type_amenities_roomTypeId_fkey" FOREIGN KEY ("roomTypeId") REFERENCES public.room_types(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.room_type_translations
    ADD CONSTRAINT "room_type_translations_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES public.room_types(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.rooms
    ADD CONSTRAINT "rooms_roomTypeId_fkey" FOREIGN KEY ("roomTypeId") REFERENCES public.room_types(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.rooms
    ADD CONSTRAINT "rooms_serviceWaiterId_fkey" FOREIGN KEY ("serviceWaiterId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.service_requests
    ADD CONSTRAINT "service_requests_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.service_requests
    ADD CONSTRAINT "service_requests_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.service_requests
    ADD CONSTRAINT "service_requests_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES public.guests(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.service_requests
    ADD CONSTRAINT "service_requests_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES public.restaurant_orders(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.service_requests
    ADD CONSTRAINT "service_requests_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES public.reservations(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.service_requests
    ADD CONSTRAINT "service_requests_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES public.rooms(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT "sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT "sessions_workAsUserId_fkey" FOREIGN KEY ("workAsUserId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.shift_handover_notes
    ADD CONSTRAINT "shift_handover_notes_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.shift_report_versions
    ADD CONSTRAINT "shift_report_versions_shiftReportId_fkey" FOREIGN KEY ("shiftReportId") REFERENCES public.shift_reports(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.shift_reports
    ADD CONSTRAINT "shift_reports_shiftId_fkey" FOREIGN KEY ("shiftId") REFERENCES public.actual_shifts(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.shift_schedules
    ADD CONSTRAINT "shift_schedules_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.shift_schedules
    ADD CONSTRAINT "shift_schedules_scheduledUserId_fkey" FOREIGN KEY ("scheduledUserId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.spin_prizes
    ADD CONSTRAINT "spin_prizes_menuItemId_fkey" FOREIGN KEY ("menuItemId") REFERENCES public.menu_items(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.spin_qr_codes
    ADD CONSTRAINT "spin_qr_codes_generatedById_fkey" FOREIGN KEY ("generatedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.spin_qr_codes
    ADD CONSTRAINT "spin_qr_codes_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES public.rooms(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.spin_results
    ADD CONSTRAINT "spin_results_menuItemId_fkey" FOREIGN KEY ("menuItemId") REFERENCES public.menu_items(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.spin_results
    ADD CONSTRAINT "spin_results_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES public.restaurant_orders(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.spin_results
    ADD CONSTRAINT "spin_results_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES public.spin_sessions(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.spin_sessions
    ADD CONSTRAINT "spin_sessions_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES public.reservations(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.spin_sessions
    ADD CONSTRAINT "spin_sessions_reservationRoomId_fkey" FOREIGN KEY ("reservationRoomId") REFERENCES public.reservation_rooms(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.spin_sessions
    ADD CONSTRAINT "spin_sessions_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES public.rooms(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.staff_reports
    ADD CONSTRAINT "staff_reports_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_deliveries
    ADD CONSTRAINT "stock_deliveries_receivedById_fkey" FOREIGN KEY ("receivedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.stock_deliveries
    ADD CONSTRAINT "stock_deliveries_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES public.stock_requests(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.stock_delivery_lines
    ADD CONSTRAINT "stock_delivery_lines_deliveryId_fkey" FOREIGN KEY ("deliveryId") REFERENCES public.stock_deliveries(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.stock_delivery_lines
    ADD CONSTRAINT "stock_delivery_lines_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES public.stock_request_items(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.stock_delivery_lines
    ADD CONSTRAINT "stock_delivery_lines_movementId_fkey" FOREIGN KEY ("movementId") REFERENCES public.inventory_movements(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_documents
    ADD CONSTRAINT "stock_documents_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES public.stored_files(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.stock_documents
    ADD CONSTRAINT "stock_documents_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES public.stock_requests(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.stock_documents
    ADD CONSTRAINT "stock_documents_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.stock_quote_lines
    ADD CONSTRAINT "stock_quote_lines_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES public.stock_request_items(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.stock_quote_lines
    ADD CONSTRAINT "stock_quote_lines_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES public.stock_quotes(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.stock_quotes
    ADD CONSTRAINT "stock_quotes_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.stock_quotes
    ADD CONSTRAINT "stock_quotes_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES public.stock_requests(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.stock_quotes
    ADD CONSTRAINT "stock_quotes_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES public.suppliers(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_request_events
    ADD CONSTRAINT "stock_request_events_byId_fkey" FOREIGN KEY ("byId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_request_events
    ADD CONSTRAINT "stock_request_events_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES public.stock_requests(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.stock_request_items
    ADD CONSTRAINT "stock_request_items_inventoryItemId_fkey" FOREIGN KEY ("inventoryItemId") REFERENCES public.inventory_items(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_request_items
    ADD CONSTRAINT "stock_request_items_movementId_fkey" FOREIGN KEY ("movementId") REFERENCES public.inventory_movements(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_request_items
    ADD CONSTRAINT "stock_request_items_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES public.stock_requests(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.stock_requests
    ADD CONSTRAINT "stock_requests_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_requests
    ADD CONSTRAINT "stock_requests_authorizedById_fkey" FOREIGN KEY ("authorizedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_requests
    ADD CONSTRAINT "stock_requests_chosenQuoteId_fkey" FOREIGN KEY ("chosenQuoteId") REFERENCES public.stock_quotes(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_requests
    ADD CONSTRAINT "stock_requests_decidedById_fkey" FOREIGN KEY ("decidedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_requests
    ADD CONSTRAINT "stock_requests_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES public.inventory_departments(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_requests
    ADD CONSTRAINT "stock_requests_expenseId_fkey" FOREIGN KEY ("expenseId") REFERENCES public.expenses(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_requests
    ADD CONSTRAINT "stock_requests_finalApprovedById_fkey" FOREIGN KEY ("finalApprovedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_requests
    ADD CONSTRAINT "stock_requests_orderedById_fkey" FOREIGN KEY ("orderedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_requests
    ADD CONSTRAINT "stock_requests_purchasedById_fkey" FOREIGN KEY ("purchasedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_requests
    ADD CONSTRAINT "stock_requests_receiptFileId_fkey" FOREIGN KEY ("receiptFileId") REFERENCES public.stored_files(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.stock_requests
    ADD CONSTRAINT "stock_requests_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.stock_requests
    ADD CONSTRAINT "stock_requests_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES public.suppliers(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.supplier_invoices
    ADD CONSTRAINT "supplier_invoices_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.supplier_invoices
    ADD CONSTRAINT "supplier_invoices_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES public.stock_requests(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.supplier_invoices
    ADD CONSTRAINT "supplier_invoices_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES public.suppliers(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.supplier_invoices
    ADD CONSTRAINT "supplier_invoices_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.supplier_payments
    ADD CONSTRAINT "supplier_payments_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.supplier_payments
    ADD CONSTRAINT "supplier_payments_expenseId_fkey" FOREIGN KEY ("expenseId") REFERENCES public.expenses(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.supplier_payments
    ADD CONSTRAINT "supplier_payments_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES public.supplier_invoices(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.supplier_payments
    ADD CONSTRAINT "supplier_payments_paidById_fkey" FOREIGN KEY ("paidById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.table_moves
    ADD CONSTRAINT "table_moves_byId_fkey" FOREIGN KEY ("byId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.table_moves
    ADD CONSTRAINT "table_moves_fromLocationId_fkey" FOREIGN KEY ("fromLocationId") REFERENCES public.restaurant_locations(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.table_moves
    ADD CONSTRAINT "table_moves_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES public.dining_sessions(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.table_moves
    ADD CONSTRAINT "table_moves_tableReservationId_fkey" FOREIGN KEY ("tableReservationId") REFERENCES public.table_reservations(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.table_moves
    ADD CONSTRAINT "table_moves_toLocationId_fkey" FOREIGN KEY ("toLocationId") REFERENCES public.restaurant_locations(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.table_reservations
    ADD CONSTRAINT "table_reservations_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.table_reservations
    ADD CONSTRAINT "table_reservations_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES public.guests(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.table_reservations
    ADD CONSTRAINT "table_reservations_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES public.restaurant_locations(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.table_reservations
    ADD CONSTRAINT "table_reservations_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.thank_you_notes
    ADD CONSTRAINT "thank_you_notes_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.thank_you_notes
    ADD CONSTRAINT "thank_you_notes_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES public.reservations(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.transport_service_option_translations
    ADD CONSTRAINT "transport_service_option_translations_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES public.transport_service_options(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.transport_service_options
    ADD CONSTRAINT "transport_service_options_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES public.transport_services(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.transport_service_translations
    ADD CONSTRAINT "transport_service_translations_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES public.transport_services(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.transport_trips
    ADD CONSTRAINT "transport_trips_confirmedById_fkey" FOREIGN KEY ("confirmedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.transport_trips
    ADD CONSTRAINT "transport_trips_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.transport_trips
    ADD CONSTRAINT "transport_trips_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.transport_trips
    ADD CONSTRAINT "transport_trips_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES public.guests(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.transport_trips
    ADD CONSTRAINT "transport_trips_priceAdjustedById_fkey" FOREIGN KEY ("priceAdjustedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.transport_trips
    ADD CONSTRAINT "transport_trips_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES public.reservations(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.transport_trips
    ADD CONSTRAINT "transport_trips_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES public.transport_services(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.transport_trips
    ADD CONSTRAINT "transport_trips_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES public.vehicles(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "users_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES public.roles(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.waiter_assignments
    ADD CONSTRAINT "waiter_assignments_fromUserId_fkey" FOREIGN KEY ("fromUserId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.waiter_assignments
    ADD CONSTRAINT "waiter_assignments_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES public.restaurant_orders(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.waiter_assignments
    ADD CONSTRAINT "waiter_assignments_toUserId_fkey" FOREIGN KEY ("toUserId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.withdrawals
    ADD CONSTRAINT "withdrawals_reconciledById_fkey" FOREIGN KEY ("reconciledById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.withdrawals
    ADD CONSTRAINT "withdrawals_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.withdrawals
    ADD CONSTRAINT "withdrawals_toAccountId_fkey" FOREIGN KEY ("toAccountId") REFERENCES public.money_accounts(id) ON UPDATE CASCADE ON DELETE SET NULL;

