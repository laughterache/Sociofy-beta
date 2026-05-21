import { Component, type ReactNode } from "react";
import { motion } from "motion/react";
import { IconRefresh, IconDashboard } from "./Icons";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("[ErrorBoundary]", error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = "/dashboard";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f5f5f2] p-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md w-full text-center"
          >
            <div className="w-20 h-20 bg-[#1e2330] rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-[6px_6px_0px_0px_#b8f53b]">
              <span className="text-[#b8f53b] text-3xl font-bold">💥</span>
            </div>
            <h2 className="text-[22px] font-bold text-[#1e2330] mb-2">
              Something went wrong
            </h2>
            <p className="text-[14px] text-gray-500 mb-6 leading-relaxed">
              We hit an unexpected issue. Don&apos;t worry — your data is safe. Try refreshing or head back home.
            </p>
            {this.state.error && (
              <div className="bg-gray-100 rounded-xl p-3 mb-6 text-left overflow-hidden">
                <p className="text-[11px] text-gray-400 font-mono truncate">
                  {this.state.error.message}
                </p>
              </div>
            )}
            <div className="flex gap-3 justify-center">
              <button
                onClick={this.handleRetry}
                className="flex items-center gap-2 bg-[#1e2330] text-white px-5 py-3 rounded-xl text-[14px] font-semibold hover:bg-black transition-colors"
              >
                <IconRefresh size={16} />
                Refresh Page
              </button>
              <button
                onClick={this.handleGoHome}
                className="flex items-center gap-2 bg-white text-[#1e2330] px-5 py-3 rounded-xl text-[14px] font-semibold border-2 border-[#1e2330] hover:bg-gray-50 transition-colors"
              >
                <IconDashboard size={16} />
                Go Home
              </button>
            </div>
          </motion.div>
        </div>
      );
    }

    return this.props.children;
  }
}
