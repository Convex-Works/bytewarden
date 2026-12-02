import { TestBed } from "@angular/core/testing";
import { mock, MockProxy } from "jest-mock-extended";
import { firstValueFrom, of } from "rxjs";

import { CollectionService } from "@bytewarden/admin-console/common";
import { OrganizationService } from "@bytewarden/common/admin-console/abstractions/organization/organization.service.abstraction";
import { PolicyService } from "@bytewarden/common/admin-console/abstractions/policy/policy.service.abstraction";
import { Organization } from "@bytewarden/common/admin-console/models/domain/organization";
import { Account, AccountService } from "@bytewarden/common/auth/abstractions/account.service";
import { BillingAccountProfileStateService } from "@bytewarden/common/billing/abstractions/account/billing-account-profile-state.service";
import { ConfigService } from "@bytewarden/common/platform/abstractions/config/config.service";
import { EnvironmentService } from "@bytewarden/common/platform/abstractions/environment.service";
import { I18nService } from "@bytewarden/common/platform/abstractions/i18n.service";
import { SendSdkApiService } from "@bytewarden/common/tools/send/services/send-sdk-api.service";
import { SendService } from "@bytewarden/common/tools/send/services/send.service.abstraction";
import { OrganizationId, CipherId } from "@bytewarden/common/types/guid";
import { FolderService } from "@bytewarden/common/vault/abstractions/folder/folder.service.abstraction";
import { RevealedCipherService } from "@bytewarden/common/vault/abstractions/revealed-cipher.service";
import { CipherType } from "@bytewarden/common/vault/enums";
import { CipherView } from "@bytewarden/common/vault/models/view/cipher.view";

import { ShareLinkService } from "./share-link.service";

const organizationId = "org-1" as OrganizationId;

function cipher(overrides: Partial<CipherView> = {}): CipherView {
  return Object.assign(new CipherView(), {
    id: "cipher-1",
    name: "Item",
    type: CipherType.Login,
    collectionIds: [],
    ...overrides,
  });
}

describe("ShareLinkService", () => {
  let organizationService: MockProxy<OrganizationService>;
  let revealedCipherService: MockProxy<RevealedCipherService>;
  let service: ShareLinkService;

  beforeEach(() => {
    const accountService = mock<AccountService>();
    accountService.activeAccount$ = of({ id: "user-1" } as Account);

    const configService = mock<ConfigService>();
    configService.getFeatureFlag$.mockReturnValue(of(true));

    const billingAccountProfileStateService = mock<BillingAccountProfileStateService>();
    billingAccountProfileStateService.hasPremiumFromAnySource$.mockReturnValue(of(true));

    organizationService = mock<OrganizationService>();
    organizationService.organizations$.mockReturnValue(of([]));

    const policyService = mock<PolicyService>();
    policyService.policiesByType$.mockReturnValue(of([]));

    const collectionService = mock<CollectionService>();
    collectionService.decryptedCollections$.mockReturnValue(of([]));

    revealedCipherService = mock<RevealedCipherService>();
    revealedCipherService.revealed$.mockReturnValue(of(new Map()));

    TestBed.configureTestingModule({
      providers: [
        ShareLinkService,
        { provide: AccountService, useValue: accountService },
        { provide: BillingAccountProfileStateService, useValue: billingAccountProfileStateService },
        { provide: CollectionService, useValue: collectionService },
        { provide: ConfigService, useValue: configService },
        { provide: EnvironmentService, useValue: mock<EnvironmentService>() },
        { provide: I18nService, useValue: mock<I18nService>() },
        { provide: OrganizationService, useValue: organizationService },
        { provide: PolicyService, useValue: policyService },
        { provide: RevealedCipherService, useValue: revealedCipherService },
        { provide: SendSdkApiService, useValue: mock<SendSdkApiService>() },
        { provide: SendService, useValue: mock<SendService>() },
        { provide: FolderService, useValue: mock<FolderService>() },
      ],
    });

    service = TestBed.inject(ShareLinkService);
  });

  describe("cipherCanBeShared$", () => {
    it("allows an ordinary item", async () => {
      expect(await firstValueFrom(service.cipherCanBeShared$(cipher()))).toBe(true);
    });

    it("refuses a restricted item, which is read-only", async () => {
      expect(await firstValueFrom(service.cipherCanBeShared$(cipher({ partial: true })))).toBe(
        false,
      );
    });

    it("refuses a restricted item even where the user can edit every organization item", async () => {
      organizationService.organizations$.mockReturnValue(
        of([{ id: organizationId, canEditAllCiphers: true } as Organization]),
      );

      expect(
        await firstValueFrom(service.cipherCanBeShared$(cipher({ organizationId, partial: true }))),
      ).toBe(false);
    });

    it("refuses a restricted item while its full view is revealed", async () => {
      const revealedView = cipher();
      revealedCipherService.revealed$.mockReturnValue(
        of(new Map([[revealedView.id as CipherId, revealedView]])),
      );

      expect(await firstValueFrom(service.cipherCanBeShared$(revealedView))).toBe(false);
    });
  });
});
