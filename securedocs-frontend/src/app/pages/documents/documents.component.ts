import { Component, OnInit } from "@angular/core"
import { CommonModule } from "@angular/common"
import { Router, RouterLink } from "@angular/router"
import { DocumentService } from "../../core/services/document.service"
import { AuthService } from "../../core/services/auth.service"

@Component({
  selector: "app-documents",
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./documents.component.html",
})
export class DocumentsComponent implements OnInit {
  documents: any[] = []
  error = ""
  lastVisited: { title: string; visitedAt: Date } | null = null

  constructor(
    private documentService: DocumentService,
    private router: Router,
    private authService: AuthService,
  ) {}

  async ngOnInit(): Promise<void> {
    this.loadLastVisitedCookie()
    await this.loadDocuments()
  }

  private loadLastVisitedCookie(): void {
    const user = this.authService.user()
    const userId = user?.userId || user?.id || "guest"
    const cookieName = `lastVisited_${userId}`
    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${cookieName}=`))
    if (match) {
      try {
        const raw = JSON.parse(
          decodeURIComponent(match.split("=").slice(1).join("=")),
        )
        this.lastVisited = {
          title: raw.title,
          visitedAt: new Date(raw.visitedAt),
        }
      } catch {
        this.lastVisited = null
      }
    }
  }

  async loadDocuments(): Promise<void> {
    try {
      this.documents = await this.documentService.getAll()
    } catch (err: any) {
      this.error = err?.error?.message || "Failed to load documents"
    }
  }

  editDocument(id: string): void {
    this.router.navigate(["/documents/edit", id])
  }

  async deleteDocument(id: string): Promise<void> {
    try {
      await this.documentService.delete(id)
      await this.loadDocuments()
    } catch (err: any) {
      this.error = err?.error?.message || "Failed to delete document"
    }
  }
}
