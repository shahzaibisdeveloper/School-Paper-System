import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { i18n } from "@/lib/i18n";
import { queryClient } from "@/lib/queryClient";
import { Paper, Approval, User } from "@shared/schema";
import { Clock, Check, AlertTriangle, User as UserIcon, Calendar, FileText, MessageSquare } from "lucide-react";

interface PendingApproval {
  id: string;
  paper: Paper;
  creator: User;
  submittedAt: string;
  status: "pending" | "approved" | "rejected";
  feedback?: string;
}

export default function ApprovalWorkflow() {
  const { user, hasRole } = useAuth();
  const { toast } = useToast();
  const [selectedPaper, setSelectedPaper] = useState<PendingApproval | null>(null);
  const [feedback, setFeedback] = useState("");
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const { data: pendingApprovals, isLoading, refetch } = useQuery<PendingApproval[]>({
    queryKey: ["/api/approvals", { status: "pending" }],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/approvals/stats"],
  });

  const approvalMutation = useMutation({
    mutationFn: async ({ paperId, status, feedback }: { paperId: string; status: "approved" | "rejected"; feedback?: string }) => {
      const response = await fetch("/api/approvals", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          paperId,
          status,
          feedback,
        }),
      });
      
      if (!response.ok) {
        throw new Error("Failed to process approval");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: i18n.translate("common.success"),
        description: "Approval processed successfully",
      });
      refetch();
      setIsReviewModalOpen(false);
      setSelectedPaper(null);
      setFeedback("");
      queryClient.invalidateQueries({ queryKey: ["/api/papers"] });
    },
    onError: (error) => {
      toast({
        title: i18n.translate("common.error"),
        description: error instanceof Error ? error.message : "Failed to process approval",
        variant: "destructive",
      });
    },
  });

  const handleQuickApprove = (paper: PendingApproval) => {
    approvalMutation.mutate({
      paperId: paper.paper.id,
      status: "approved",
    });
  };

  const handleReview = (paper: PendingApproval) => {
    setSelectedPaper(paper);
    setIsReviewModalOpen(true);
  };

  const handleSubmitReview = (status: "approved" | "rejected") => {
    if (!selectedPaper) return;
    
    approvalMutation.mutate({
      paperId: selectedPaper.paper.id,
      status,
      feedback: feedback.trim() || undefined,
    });
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
    };
    return variants[status as keyof typeof variants] || "bg-gray-100 text-gray-800";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Less than an hour ago";
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  };

  if (!hasRole("school_head") && !hasRole("admin")) {
    return (
      <div className="p-8 text-center">
        <div className="max-w-md mx-auto">
          <AlertTriangle className="mx-auto h-12 w-12 text-amber-500 mb-4" />
          <h2 className="text-xl font-semibold text-text-primary mb-2">Access Restricted</h2>
          <p className="text-text-secondary">You don't have permission to access the approval workflow.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8" data-testid="approval-workflow-page">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-primary">
          {i18n.translate("approvals.title")}
        </h1>
        <p className="text-text-secondary mt-1">
          {i18n.translate("approvals.subtitle")}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary">
                  {i18n.translate("approvals.pendingReview")}
                </p>
                <p className="text-2xl font-bold text-accent">
                  {pendingApprovals?.length || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                <Clock className="text-accent" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary">
                  {i18n.translate("approvals.approvedToday")}
                </p>
                <p className="text-2xl font-bold text-secondary">
                  {stats?.approvedToday || 8}
                </p>
              </div>
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Check className="text-secondary" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary">
                  {i18n.translate("approvals.revisionRequired")}
                </p>
                <p className="text-2xl font-bold text-red-500">
                  {stats?.revisionRequired || 3}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="text-red-500" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Approvals */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-text-primary">
            Pending Approvals
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!pendingApprovals || pendingApprovals.length === 0 ? (
            <div className="text-center py-8">
              <Check className="mx-auto h-12 w-12 text-green-500 mb-4" />
              <h3 className="text-lg font-medium text-text-primary mb-2">All caught up!</h3>
              <p className="text-text-secondary">No papers pending approval at the moment.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {pendingApprovals.map((approval) => (
                <div key={approval.id} className="py-6 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-2">
                        <h4 className="font-medium text-text-primary">
                          {approval.paper.title}
                        </h4>
                        <Badge className={getStatusBadge(approval.status)}>
                          {approval.status === "pending" && i18n.translate("approvals.pendingReview")}
                          {approval.status === "approved" && "Approved"}
                          {approval.status === "rejected" && i18n.translate("approvals.revisionRequired")}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-6 text-sm text-text-secondary">
                        <span className="flex items-center">
                          <UserIcon className="mr-1" size={14} />
                          Created by: {approval.creator.name}
                        </span>
                        <span className="flex items-center">
                          <Calendar className="mr-1" size={14} />
                          Submitted: {formatTimeAgo(approval.submittedAt)}
                        </span>
                        <span className="flex items-center">
                          <FileText className="mr-1" size={14} />
                          Grade {approval.paper.grade}, {approval.paper.totalMarks} marks
                        </span>
                      </div>
                      {approval.feedback && (
                        <div className="mt-2 p-3 bg-red-50 rounded-lg">
                          <p className="text-sm text-red-700 flex items-start">
                            <MessageSquare className="mr-1 mt-0.5 flex-shrink-0" size={14} />
                            Feedback: {approval.feedback}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <Button
                        variant="outline"
                        onClick={() => handleReview(approval)}
                        data-testid={`button-review-${approval.id}`}
                      >
                        {i18n.translate("approvals.review")}
                      </Button>
                      {approval.status === "pending" && (
                        <Button
                          onClick={() => handleQuickApprove(approval)}
                          disabled={approvalMutation.isPending}
                          className="bg-secondary text-white hover:bg-green-700"
                          data-testid={`button-quick-approve-${approval.id}`}
                        >
                          {i18n.translate("approvals.quickApprove")}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Review Modal */}
      <Dialog open={isReviewModalOpen} onOpenChange={setIsReviewModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review Paper: {selectedPaper?.paper.title}</DialogTitle>
          </DialogHeader>
          
          {selectedPaper && (
            <div className="space-y-6">
              {/* Paper Details */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-surface rounded-lg">
                <div className="space-y-2">
                  <div><span className="text-text-secondary">Subject:</span> {selectedPaper.paper.subjectId}</div>
                  <div><span className="text-text-secondary">Grade:</span> {selectedPaper.paper.grade}</div>
                  <div><span className="text-text-secondary">Duration:</span> {selectedPaper.paper.duration} min</div>
                </div>
                <div className="space-y-2">
                  <div><span className="text-text-secondary">Total Marks:</span> {selectedPaper.paper.totalMarks}</div>
                  <div><span className="text-text-secondary">Language:</span> {selectedPaper.paper.language.toUpperCase()}</div>
                  <div><span className="text-text-secondary">Type:</span> {selectedPaper.paper.examType}</div>
                </div>
              </div>

              {/* Feedback */}
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  {i18n.translate("approvals.feedback")} (Optional)
                </label>
                <Textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Provide feedback for the teacher..."
                  rows={4}
                  data-testid="textarea-feedback"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200">
                <Button
                  variant="outline"
                  onClick={() => setIsReviewModalOpen(false)}
                  data-testid="button-cancel-review"
                >
                  {i18n.translate("common.cancel")}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleSubmitReview("rejected")}
                  disabled={approvalMutation.isPending}
                  className="border-red-300 text-red-600 hover:bg-red-50"
                  data-testid="button-reject-paper"
                >
                  {i18n.translate("approvals.reject")}
                </Button>
                <Button
                  onClick={() => handleSubmitReview("approved")}
                  disabled={approvalMutation.isPending}
                  className="bg-secondary text-white hover:bg-green-700"
                  data-testid="button-approve-paper"
                >
                  {approvalMutation.isPending ? "Processing..." : i18n.translate("approvals.approve")}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
