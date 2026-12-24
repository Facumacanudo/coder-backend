function isValidId(id) {
  return /^\d+$/.test(id) && Number(id) > 0;
}

export function createServicesController(serviceManager) {
  return {
    async getServices(req, res) {
      try {
        const { category, available } = req.query;

        if (available !== undefined && !["true", "false"].includes(available)) {
          return res.status(400).json({
            status: "NotOk",
            message: "available debe ser true o false",
          });
        }

        const services = await serviceManager.getServices({
          category,
          available:
            available === undefined ? undefined : available === "true",
        });
        return res.json({ payload: services, status: "Ok" });
      } catch (error) {
        console.error(error);
        return res.status(500).json({
          status: "NotOk",
          message: "Error al obtener los servicios",
        });
      }
    },

    async getServiceById(req, res) {
      if (!isValidId(req.params.sid)) {
        return res.status(400).json({
          status: "NotOk",
          message: "El id del servicio debe ser un entero positivo",
        });
      }

      try {
        const service = await serviceManager.getServiceById(req.params.sid);
        if (!service) {
          return res.status(404).json({
            status: "NotOk",
            message: "Servicio no encontrado",
          });
        }
        return res.json({ payload: service, status: "Ok" });
      } catch (error) {
        console.error(error);
        return res.status(500).json({
          status: "NotOk",
          message: "Error al obtener el servicio",
        });
      }
    },

    async createService(req, res) {
      try {
        const result = await serviceManager.addService(req.body);
        return res.status(201).json(result);
      } catch (error) {
        console.error(error);
        return res.status(500).json({
          status: "NotOk",
          message: "Error al crear el servicio",
        });
      }
    },

    async updateService(req, res) {
      if (!isValidId(req.params.sid)) {
        return res.status(400).json({
          status: "NotOk",
          message: "El id del servicio debe ser un entero positivo",
        });
      }

      try {
        const result = await serviceManager.updateService(
          req.params.sid,
          req.body,
        );
        if (result.status === "NotOk") {
          return res.status(404).json({
            status: "NotOk",
            message: "Servicio no encontrado",
          });
        }
        return res.json(result);
      } catch (error) {
        console.error(error);
        return res.status(500).json({
          status: "NotOk",
          message: "Error al actualizar el servicio",
        });
      }
    },

    async deleteService(req, res) {
      if (!isValidId(req.params.sid)) {
        return res.status(400).json({
          status: "NotOk",
          message: "El id del servicio debe ser un entero positivo",
        });
      }

      try {
        const result = await serviceManager.deleteService(req.params.sid);
        if (result.status === "NotOk") {
          return res.status(404).json({
            status: "NotOk",
            message: "Servicio no encontrado",
          });
        }
        return res.json(result);
      } catch (error) {
        console.error(error);
        return res.status(500).json({
          status: "NotOk",
          message: "Error al eliminar el servicio",
        });
      }
    },
  };
}
