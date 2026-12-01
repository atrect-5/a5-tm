import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Shared application footer across pages.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-footer',
  template: `
    <footer class="w-full bg-surface-container-low mt-space-xl py-space-lg">
      <div class="max-w-7xl mx-auto px-margin-desktop flex flex-col sm:flex-row items-center justify-between gap-space-md text-on-surface-variant font-body-sm text-body-sm">
        <span>© 2025 a5-tm. Gestor personal de alto rendimiento.</span>
        <div class="flex items-center gap-space-lg">
          <a class="hover:text-on-surface transition-colors font-label-md text-label-md" href="#">Privacidad</a>
          <a class="hover:text-on-surface transition-colors font-label-md text-label-md" href="#">Términos</a>
        </div>
      </div>
    </footer>
  `
})
export class AppFooter {}
