import { AuthProvider } from "@/features/auth/context/AuthContext";
import AppRoutes from "@/routes/AppRoutes";
import { App as AntApp, ConfigProvider } from "antd";
import uz from "antd/locale/uz_UZ";
import { StyleProvider } from "@ant-design/cssinjs";
import { BrowserRouter } from "react-router-dom";

const App = () => (
  // `layer` — antd stillarini @layer ichiga joylaydi (index.css dagi tartibga qarang)
  <StyleProvider layer>
    <ConfigProvider
      locale={uz}
      theme={{
        token: {
          colorPrimary: "#3975ed",
          colorTextBase: "#3d3b3a",
          borderRadius: 8,
          fontFamily: "Inter, system-ui, sans-serif",
        },
      }}
    >
      <AntApp>
        <BrowserRouter>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  </StyleProvider>
);

export default App;