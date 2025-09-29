class MockBase {
  constructor(data = {}) {
    Object.assign(this, data);
  }

  async save() {
    return this;
  }

  populate(path) {
    return this;
  }
}

module.exports = MockBase;