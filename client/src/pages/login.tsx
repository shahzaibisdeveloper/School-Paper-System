import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { UserRole } from "@shared/schema";
import { GraduationCap, Mail, Lock, User } from "lucide-react";
import { i18n } from "@/lib/i18n";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "teacher" as UserRole,
  });
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(formData);
      setLocation("/dashboard");
      toast({
        title: i18n.translate("common.success"),
        description: "Successfully logged in",
      });
    } catch (error) {
      toast({
        title: i18n.translate("common.error"),
        description: error instanceof Error ? error.message : "Login failed",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-white to-secondary/10">
      <Card className="w-full max-w-md mx-4 shadow-xl">
        <CardHeader className="text-center pb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="text-2xl text-white" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-2">QuizForge</h1>
          <p className="text-text-secondary">School Question Paper Generation System</p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6" data-testid="login-form">
            <div>
              <Label htmlFor="email" className="block text-sm font-medium text-text-primary mb-2">
                {i18n.translate("auth.email")}
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-text-secondary" size={18} />
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="pl-10"
                  placeholder="Enter your email"
                  required
                  data-testid="input-email"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password" className="block text-sm font-medium text-text-primary mb-2">
                {i18n.translate("auth.password")}
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-text-secondary" size={18} />
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="pl-10"
                  placeholder="Enter your password"
                  required
                  data-testid="input-password"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="role" className="block text-sm font-medium text-text-primary mb-2">
                {i18n.translate("auth.role")}
              </Label>
              <Select
                value={formData.role}
                onValueChange={(value: UserRole) => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger data-testid="select-role">
                  <User className="mr-2" size={18} />
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="teacher">Teacher</SelectItem>
                  <SelectItem value="school_head">School Head</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 transition-colors duration-200 font-medium"
              disabled={isLoading}
              data-testid="button-login"
            >
              {isLoading ? i18n.translate("common.loading") : i18n.translate("auth.signIn")}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <a href="#" className="text-primary hover:text-blue-700 text-sm">
              {i18n.translate("auth.forgotPassword")}
            </a>
          </div>

          <div className="mt-4 text-center text-xs text-text-secondary">
            Demo credentials: admin@school.edu / admin123 (Admin role)
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
