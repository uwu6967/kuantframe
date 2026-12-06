import { ErrorModal } from "@components/Modals/Error";
import { useAppContext } from "@contexts/app.context";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import classes from "./Error.module.css";

export default function ErrorPage() {
  const { app_error, app_info } = useAppContext();
  const navigate = useNavigate();
  useEffect(() => {
    if (!app_error) navigate("/");
  }, [app_error]);

  return (
    <div className={`kf-grid ${classes.page}`}>
      <ErrorModal app_info={app_info} error={app_error?.error} />
    </div>
  );
}
