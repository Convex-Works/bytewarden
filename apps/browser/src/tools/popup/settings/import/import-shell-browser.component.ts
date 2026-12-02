import { ChangeDetectionStrategy, Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";

import { CollectionService } from "@bytewarden/admin-console/common";
import { BytewardenLogo } from "@bytewarden/assets/svg";
import { SvgModule, TypographyModule } from "@bytewarden/components";
import { ImportShellProgressComponent, importShellProviders } from "@bytewarden/importer-ui";
import { I18nPipe } from "@bytewarden/ui-common";

import { PopupPageComponent } from "../../../../platform/popup/layout/popup-page.component";

@Component({
  templateUrl: "import-shell-browser.component.html",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PopupPageComponent,
    SvgModule,
    TypographyModule,
    I18nPipe,
    ImportShellProgressComponent,
    RouterOutlet,
  ],
  providers: importShellProviders(CollectionService),
})
export class ImportShellBrowserComponent {
  protected readonly logo = BytewardenLogo;
}
