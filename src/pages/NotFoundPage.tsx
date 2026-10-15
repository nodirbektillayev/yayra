import { Button, Result } from "antd";
import { useNavigate } from "react-router-dom";

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div className="flex h-full items-center justify-center">
      <Result
        status="404"
        title="404"
        subTitle="Sahifa topilmadi"
        extra={
          <Button type="primary" onClick={() => navigate("/dashboard")}>
            Bosh sahifaga qaytish
          </Button>
        }
      />
    </div>
  );
};

export default NotFoundPage;