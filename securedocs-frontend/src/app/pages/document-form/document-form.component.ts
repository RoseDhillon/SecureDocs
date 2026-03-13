import { Component, OnInit } from "@angular/core"
import { FormsModule } from "@angular/forms"
import { ActivatedRoute, Router } from "@angular/router"
import { CommonModule } from "@angular/common"
import { DocumentService } from "../../core/services/document.service"
import { AuthService } from "../../core/services/auth.service"

@Component({
  selector: "app-document-form",
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: "./document-form.component.html",
})
export class DocumentFormComponent implements OnInit {
  form = {
    title: "",
    description: "",
  }

  documentId: string | null = null
  isEditMode = false
  error = ""

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private documentService: DocumentService,
    private authService: AuthService,
  ) {}

  async ngOnInit(): Promise<void> {
    this.documentId = this.route.snapshot.paramMap.get("id")
    this.isEditMode = !!this.documentId

    if (this.isEditMode && this.documentId) {
      try {
        const document: any = await this.documentService.getById(
          this.documentId,
        )
        this.form.title = document.title
        this.form.description = document.description
        this.setLastVisitedCookie(document.title)
      } catch (err: any) {
        this.error = err?.error?.message || "Failed to load document"
      }
    }
  }

  private setLastVisitedCookie(title: string): void {
    const user = this.authService.user()
    const userId = user?.userId || user?.id || "guest"
    const cookieName = `lastVisited_${userId}`
    const value = encodeURIComponent(
      JSON.stringify({
        title,
        visitedAt: new Date().toISOString(),
      }),
    )
    // Cookie expires in 30 days
    const expires = new Date(
      Date.now() + 30 * 24 * 60 * 60 * 1000,
    ).toUTCString()
    document.cookie = `${cookieName}=${value}; expires=${expires}; path=/; SameSite=Lax`
  }

  async submit(): Promise<void> {
    this.error = ""

    try {
      if (this.isEditMode && this.documentId) {
        await this.documentService.update(this.documentId, this.form)
      } else {
        await this.documentService.create(this.form)
      }

      this.router.navigate(["/documents"])
    } catch (err: any) {
      this.error = err?.error?.message || "Save failed"
    }
  }
}
